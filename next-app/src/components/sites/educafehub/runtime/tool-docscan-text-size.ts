import { stampPdfFooterWatermark } from "./watermark";
import {
  $,
  canvas,
  chipGroup,
  c2b,
  ctx2d,
  downloadBlob,
  ensureCoreLibs,
  input,
  loadImg,
  loadScriptOnce,
  padJpeg,
  setMsg,
  toTargetKB,
  wireDrop,
} from "./helpers";
import { T, onLangChange, showToast } from "./state";
import { detectCorners, insetQuad, warp, type Pt } from "./tool-doccrop";

// Document Scan, Text & Size: one upload -> auto corners (tool-doccrop) ->
// straighten -> read text (Tesseract, lazy, same CDN as tool-ocr) ->
// download JPG/PNG/PDF at the exact pixel size and KB the form asks.
// The photo and the text never leave the device; only library files download.
const TESSERACT_SRC =
  "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";

const CARD_RATIO = 1.586; // 85.6 x 53.98 mm card (Aadhaar / PAN)
const PRESETS: Record<string, { w: number; h: number }> = {
  card: { w: 1011, h: 638 }, // card @300dpi
  a4: { w: 2480, h: 3508 }, // A4 @300dpi
  passport: { w: 413, h: 531 }, // 35x45mm @300dpi
};

interface Page {
  img: HTMLImageElement | null;
  file: File | null;
  url: string;
  work: HTMLCanvasElement | null; // working copy, long side capped at 2600 px
  corners: Pt[]; // TL, TR, BR, BL in working-copy pixels
  out: HTMLCanvasElement | null; // last warped (straightened) result
  detected: boolean;
}

interface TessLogger {
  status: string;
  progress: number;
}
// Local cast instead of a global Window declaration: tool-ocr.ts already
// declares Window.Tesseract (File); redeclaring it here with Blob would clash.
interface TessLib {
  recognize: (
    image: Blob,
    langs: string,
    opts: { logger: (m: TessLogger) => void },
  ) => Promise<{ data: { text: string } }>;
}

const emptyPage = (): Page => ({
  img: null,
  file: null,
  url: "",
  work: null,
  corners: [],
  out: null,
  detected: false,
});

const dist = (a: Pt, b: Pt): number => Math.hypot(a.x - b.x, a.y - b.y);

function applyGrey(cv: HTMLCanvasElement): void {
  const ctx = ctx2d(cv);
  const d = ctx.getImageData(0, 0, cv.width, cv.height);
  const px = d.data;
  for (let i = 0; i < px.length; i += 4) {
    const v = Math.round(0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]);
    px[i] = v;
    px[i + 1] = v;
    px[i + 2] = v;
  }
  ctx.putImageData(d, 0, 0);
}

export function initDocScanTextSize(): void {
  if (!document.getElementById("doc-scan-text-size")) return;

  let pages: Page[] = [emptyPage()];
  let active = 0; // 0 = front side, 1 = back side
  let mode = "colour"; // "colour" | "grey" | "bw"
  let preset = "card"; // "card" | "a4" | "passport" | "custom" | "free"
  let targetKB = 200;
  let exact = false;
  let lang = "eng+hin";
  let pdfLayout = "pages"; // "pages" | "sheet"
  let ocrBusy = false;
  let busy = false; // jpg / png / pdf / rotate in flight
  let renderSeq = 0;
  let renderTimer: ReturnType<typeof setTimeout> | null = null;
  let outputTimer: ReturnType<typeof setTimeout> | null = null;
  let outputSeq = 0;
  let jpgCache: { sig: string; blob: Blob; w: number; h: number } | null = null;

  const handles = [$("dsH0"), $("dsH1"), $("dsH2"), $("dsH3")];
  const text = $("dsText") as HTMLTextAreaElement;
  const prog = $("dsProg");
  const page = (): Page => pages[active];

  // ---- small helpers -------------------------------------------------------

  function setChip(id: string, value: string): void {
    $(id)
      .querySelectorAll<HTMLElement>(".chip")
      .forEach((ch) => {
        const on = ch.getAttribute("data-v") === value;
        ch.setAttribute("aria-pressed", on ? "true" : "false");
        ch.classList.toggle("saf", on);
      });
  }

  function clearChips(id: string): void {
    $(id)
      .querySelectorAll<HTMLElement>(".chip")
      .forEach((ch) => {
        ch.setAttribute("aria-pressed", "false");
        ch.classList.remove("saf");
      });
  }

  function customDims(): { w: number; h: number } | null {
    const w = parseInt(input("dsCustomW").value, 10);
    const h = parseInt(input("dsCustomH").value, 10);
    if (!Number.isFinite(w) || !Number.isFinite(h)) return null;
    if (w < 50 || w > 4000 || h < 50 || h > 4000) return null;
    return { w, h };
  }

  function presetDims(): { w: number; h: number } | null {
    if (preset === "custom") return customDims();
    return PRESETS[preset] ?? null; // "free" -> null (original crop size)
  }

  function customInvalid(): boolean {
    return preset === "custom" && !customDims();
  }

  function syncButtons(): void {
    const p = page();
    const hasOut = !!p.out;
    const anyOut = pages.some((pg) => !!pg.out);
    const bothOut = pages.length === 2 && pages.every((pg) => !!pg.out);
    ($("dsRotate") as HTMLButtonElement).disabled = !p.work || busy;
    ($("dsReset") as HTMLButtonElement).disabled = !p.work || busy;
    const backBtn = $("dsAddBack") as HTMLButtonElement;
    backBtn.disabled = !pages[0].out || busy;
    backBtn.textContent =
      pages.length === 1
        ? T("dsAddBackBtn")
        : active === 0
          ? T("dsEditBackBtn")
          : T("dsEditFrontBtn");
    ($("dsJpg") as HTMLButtonElement).disabled = !hasOut || customInvalid() || busy;
    ($("dsPng") as HTMLButtonElement).disabled = !hasOut || customInvalid() || busy;
    ($("dsPdf") as HTMLButtonElement).disabled = !anyOut || customInvalid() || busy;
    ($("dsPdfLayoutRow") as HTMLElement).hidden = !bothOut;
    ($("dsOcrGo") as HTMLButtonElement).disabled = !hasOut || ocrBusy;
    const hasText = text.value.trim().length > 0;
    ($("dsCopy") as HTMLButtonElement).disabled = !hasText || ocrBusy;
    ($("dsTxt") as HTMLButtonElement).disabled = !hasText || ocrBusy;
  }

  function quadRatio(corners: Pt[]): number {
    const w = (dist(corners[0], corners[1]) + dist(corners[3], corners[2])) / 2;
    const h = (dist(corners[0], corners[3]) + dist(corners[1], corners[2])) / 2;
    return h > 0 ? w / h : 0;
  }

  // ---- corners editor (same pattern as initDocCrop) ------------------------

  function positionHandles(): void {
    const p = page();
    if (!p.work) return;
    const work = p.work;
    p.corners.forEach((pt, i) => {
      handles[i].style.left = `${(pt.x / work.width) * 100}%`;
      handles[i].style.top = `${(pt.y / work.height) * 100}%`;
    });
  }

  function drawEditor(): void {
    const p = page();
    if (!p.work) return;
    const cv = canvas("dsCanvas");
    const ctx = ctx2d(cv);
    ctx.drawImage(p.work, 0, 0, cv.width, cv.height);
    if (p.corners.length === 4) {
      const sx = cv.width / p.work.width;
      const sy = cv.height / p.work.height;
      ctx.beginPath();
      p.corners.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x * sx, pt.y * sy);
        else ctx.lineTo(pt.x * sx, pt.y * sy);
      });
      ctx.closePath();
      ctx.fillStyle = "rgba(15,118,110,0.10)";
      ctx.fill();
      ctx.strokeStyle = "#0F766E";
      ctx.lineWidth = Math.max(2, cv.width / 300);
      ctx.stroke();
    }
    positionHandles();
  }

  function sizeEditor(): void {
    const p = page();
    if (!p.work) return;
    const dispScale = Math.min(680 / p.work.width, 520 / p.work.height, 1);
    const ed = canvas("dsCanvas");
    ed.width = Math.max(2, Math.round(p.work.width * dispScale));
    ed.height = Math.max(2, Math.round(p.work.height * dispScale));
    ($("dsStage") as HTMLElement).hidden = false;
  }

  function autoCorners(p: Page): { corners: Pt[]; detected: boolean } {
    if (!p.img || !p.work) return { corners: [], detected: false };
    const wsc = p.work.width / p.img.naturalWidth;
    const det = detectCorners(p.img);
    if (det) {
      return { corners: det.map((pt) => ({ x: pt.x * wsc, y: pt.y * wsc })), detected: true };
    }
    return { corners: insetQuad(p.work.width, p.work.height), detected: false };
  }

  // ---- warp / preview ------------------------------------------------------

  function warpPage(p: Page): HTMLCanvasElement | null {
    if (!p.work || p.corners.length !== 4) return null;
    const out = warp(p.work, p.corners, mode === "bw" ? "bw" : "orig");
    if (out && mode === "grey") applyGrey(out);
    return out;
  }

  function renderWarp(): void {
    const p = page();
    if (!p.work || p.corners.length !== 4) return;
    renderSeq++;
    const out = warpPage(p);
    p.out = out;
    if (!out) {
      setMsg("dsMsg", T("dcBadCorners"), "warn");
      $("dsOutLine").textContent = "";
      syncButtons();
      return;
    }
    const outCv = canvas("dsOut");
    outCv.width = out.width;
    outCv.height = out.height;
    ctx2d(outCv).drawImage(out, 0, 0);
    $("dsStat").textContent = `${out.width} × ${out.height} px`;
    if (preset === "card" && out.height > out.width) {
      setMsg("dsMsg", T("dsPortraitHint"), "warn");
    }
    syncButtons();
    scheduleOutput();
  }

  function scheduleRender(): void {
    if (renderTimer) clearTimeout(renderTimer);
    renderTimer = setTimeout(renderWarp, 120);
  }

  function setCorners(corners: Pt[], detected: boolean): void {
    const p = page();
    p.corners = corners;
    p.detected = detected;
    setMsg("dsMsg", detected ? "" : T("dsNoCorners"), detected ? "" : "warn");
    $("dsInfo").textContent = detected ? T("dcDetected") : "";
    drawEditor();
    renderWarp();
  }

  // ---- exact size / exact KB ----------------------------------------------

  function applyPreset(cv: HTMLCanvasElement): HTMLCanvasElement {
    const dims = presetDims();
    if (!dims) return cv; // original crop, as-is
    const out = document.createElement("canvas");
    out.width = dims.w;
    out.height = dims.h;
    const ctx = ctx2d(out);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, dims.w, dims.h);
    const ratio = cv.width / cv.height;
    if (preset === "card" && Math.abs(ratio - CARD_RATIO) <= 0.12) {
      ctx.drawImage(cv, 0, 0, dims.w, dims.h); // already card-shaped: exact fill
    } else {
      // Contain-fit: whole document visible, white padding, never crop content.
      const sc = Math.min(dims.w / cv.width, dims.h / cv.height);
      const w = Math.round(cv.width * sc);
      const h = Math.round(cv.height * sc);
      ctx.drawImage(cv, Math.round((dims.w - w) / 2), Math.round((dims.h - h) / 2), w, h);
    }
    return out;
  }

  async function exactKbBlob(
    cv: HTMLCanvasElement,
    kb: number,
    lockDims: boolean,
  ): Promise<Blob> {
    const target = kb * 1024;
    if (!lockDims) return toTargetKB(cv, kb); // free size: may shrink dimensions
    // Preset chosen: pixel size is a promise, search quality only.
    let best = await c2b(cv, 0.95);
    if (best.size <= target) return best;
    let smallest = best;
    let lo = 0.08;
    let hi = 0.95;
    let under: Blob | null = null;
    for (let i = 0; i < 10; i++) {
      const mid = (lo + hi) / 2;
      const b = await c2b(cv, mid);
      if (b.size < smallest.size) smallest = b;
      if (b.size <= target) {
        under = b;
        lo = mid;
      } else {
        hi = mid;
      }
    }
    return under ?? smallest; // caller reports the honest achieved KB
  }

  async function prepareJpg(): Promise<{ blob: Blob; w: number; h: number } | null> {
    const p = page();
    if (!p.out || customInvalid()) return null;
    const dims = presetDims();
    const sig = [
      renderSeq,
      active,
      mode,
      preset,
      dims ? `${dims.w}x${dims.h}` : "free",
      targetKB,
      exact ? "exact" : "under",
    ].join("|");
    if (jpgCache && jpgCache.sig === sig) return jpgCache;
    const sized = applyPreset(p.out);
    let blob = await exactKbBlob(sized, targetKB, preset !== "free");
    if (exact && blob.size < targetKB * 1024) {
      blob = await padJpeg(blob, targetKB * 1024);
    }
    jpgCache = { sig, blob, w: sized.width, h: sized.height };
    return jpgCache;
  }

  function kbText(bytes: number): string {
    const kb = bytes / 1024;
    return kb >= 100 ? String(Math.round(kb)) : kb.toFixed(1);
  }

  async function refreshOutput(): Promise<void> {
    const seq = ++outputSeq;
    const line = $("dsOutLine");
    if (!page().out) {
      line.textContent = "";
      return;
    }
    if (customInvalid()) {
      line.textContent = "";
      $("dsCustomErr").textContent = T("dsCustomErr");
      syncButtons();
      return;
    }
    $("dsCustomErr").textContent = "";
    const prep = await prepareJpg();
    if (seq !== outputSeq || !prep) return; // superseded by a newer change
    let txt = T("dsOutLine")
      .replace("{w}", String(prep.w))
      .replace("{h}", String(prep.h))
      .replace("{kb}", kbText(prep.blob.size))
      .replace("{fmt}", "JPG");
    if (prep.blob.size > targetKB * 1024) {
      txt +=
        " ⚠ " +
        T("dsKbMiss")
          .replace("{kb}", String(targetKB))
          .replace("{got}", kbText(prep.blob.size));
    }
    line.textContent = txt;
    syncButtons();
  }

  function scheduleOutput(): void {
    if (outputTimer) clearTimeout(outputTimer);
    outputTimer = setTimeout(() => void refreshOutput(), 300);
  }

  function baseName(): string {
    const f = page().file;
    return f ? f.name.replace(/\.[^.]+$/, "") : "document";
  }

  // ---- upload --------------------------------------------------------------

  function showPage(): void {
    const p = page();
    const dropImg = $("dsDropImg") as HTMLImageElement;
    if (p.url) {
      dropImg.src = p.url;
      $("dsDrop").classList.add("hasimg");
    } else {
      dropImg.removeAttribute("src");
      $("dsDrop").classList.remove("hasimg");
    }
    $("dsName").textContent = p.file ? "📄 " + p.file.name : "";
    if (p.work) {
      sizeEditor();
      drawEditor();
      $("dsInfo").textContent = p.detected ? T("dcDetected") : "";
      renderWarp();
    } else {
      ($("dsStage") as HTMLElement).hidden = true;
      const outCv = canvas("dsOut");
      outCv.width = 620;
      outCv.height = 400;
      ctx2d(outCv).clearRect(0, 0, outCv.width, outCv.height);
      $("dsStat").innerHTML = "";
      const span = document.createElement("span");
      span.setAttribute("data-i18n", "dcWait");
      span.textContent = T("dcWait");
      $("dsStat").appendChild(span);
      $("dsOutLine").textContent = "";
      $("dsInfo").textContent = "";
      syncButtons();
    }
  }

  async function onFile(f: File): Promise<void> {
    if (!/^image\//.test(f.type) && !/\.(jpe?g|png|webp|bmp|hei[cf])$/i.test(f.name)) {
      setMsg("dsMsg", T("ocrErrFile"), "warn");
      return;
    }
    try {
      const r = await loadImg(f);
      const p = page();
      if (p.url) URL.revokeObjectURL(p.url);
      p.img = r.img;
      p.file = f;
      p.url = r.url;
      const wsc = Math.min(1, 2600 / Math.max(r.img.naturalWidth, r.img.naturalHeight));
      const work = document.createElement("canvas");
      work.width = Math.max(2, Math.round(r.img.naturalWidth * wsc));
      work.height = Math.max(2, Math.round(r.img.naturalHeight * wsc));
      ctx2d(work).drawImage(r.img, 0, 0, work.width, work.height);
      p.work = work;
      ($("dsDropImg") as HTMLImageElement).src = r.url;
      $("dsDrop").classList.add("hasimg");
      $("dsName").textContent = "📄 " + f.name;
      sizeEditor();
      const ac = autoCorners(p);
      if (active === 0 && ac.corners.length === 4) {
        // Card-shaped quad -> card preset, anything else -> A4. User can change.
        preset = Math.abs(quadRatio(ac.corners) - CARD_RATIO) <= 0.12 ? "card" : "a4";
        setChip("dsPreset", preset);
        ($("dsCustomRow") as HTMLElement).hidden = true;
      }
      setCorners(ac.corners, ac.detected);
    } catch {
      setMsg("dsMsg", T("dcLoadFail"), "warn");
    }
  }

  wireDrop("dsDrop", "dsFile", (f) => void onFile(f));
  document.addEventListener("paste", (e) => {
    const item = Array.from(e.clipboardData?.items ?? []).find((i) => i.type.startsWith("image/"));
    const f = item?.getAsFile();
    if (f) void onFile(f);
  });

  // Drag a corner: pointer capture on the handle itself (same as DocCrop).
  handles.forEach((handle, i) => {
    handle.addEventListener("pointerdown", (e) => {
      if ((e as PointerEvent).button !== 0 || !page().work) return;
      handle.setPointerCapture((e as PointerEvent).pointerId);
    });
    handle.addEventListener("pointermove", (e) => {
      const p = page();
      if (!p.work || !handle.hasPointerCapture((e as PointerEvent).pointerId)) return;
      const rect = canvas("dsCanvas").getBoundingClientRect();
      const work = p.work;
      const x = (((e as PointerEvent).clientX - rect.left) / rect.width) * work.width;
      const y = (((e as PointerEvent).clientY - rect.top) / rect.height) * work.height;
      p.corners[i] = {
        x: Math.min(work.width, Math.max(0, x)),
        y: Math.min(work.height, Math.max(0, y)),
      };
      drawEditor();
      scheduleRender();
    });
    handle.addEventListener("keydown", (e) => {
      const p = page();
      if (!p.work) return;
      const key = (e as KeyboardEvent).key;
      const work = p.work;
      const step = ((e as KeyboardEvent).shiftKey ? 0.05 : 0.01) * work.width;
      const pt = { ...p.corners[i] };
      if (key === "ArrowLeft") pt.x -= step;
      else if (key === "ArrowRight") pt.x += step;
      else if (key === "ArrowUp") pt.y -= step;
      else if (key === "ArrowDown") pt.y += step;
      else return;
      e.preventDefault();
      pt.x = Math.min(work.width, Math.max(0, pt.x));
      pt.y = Math.min(work.height, Math.max(0, pt.y));
      p.corners[i] = pt;
      drawEditor();
      scheduleRender();
    });
  });

  // ---- controls ------------------------------------------------------------

  chipGroup("dsMode", (v) => {
    mode = v;
    setChip("dsMode", v);
    pages.forEach((p) => {
      if (p !== page() && p.work) p.out = warpPage(p);
    });
    renderWarp();
  });

  chipGroup("dsPreset", (v) => {
    preset = v;
    setChip("dsPreset", v);
    ($("dsCustomRow") as HTMLElement).hidden = v !== "custom";
    if (v === "card" && page().out && (page().out as HTMLCanvasElement).height > (page().out as HTMLCanvasElement).width) {
      setMsg("dsMsg", T("dsPortraitHint"), "warn");
    }
    syncButtons();
    scheduleOutput();
  });

  chipGroup("dsKb", (v) => {
    targetKB = parseInt(v, 10) || 200;
    setChip("dsKb", v);
    input("dsKbCustom").value = "";
    $("dsKbErr").textContent = "";
    scheduleOutput();
  });

  chipGroup("dsLang", (v) => {
    lang = v;
    setChip("dsLang", v);
  });

  chipGroup("dsPdfLayout", (v) => {
    pdfLayout = v;
    setChip("dsPdfLayout", v);
  });

  ["dsCustomW", "dsCustomH"].forEach((id) => {
    input(id).addEventListener("input", () => {
      syncButtons();
      scheduleOutput();
    });
  });

  input("dsKbCustom").addEventListener("input", () => {
    const v = parseInt(input("dsKbCustom").value, 10);
    if (!input("dsKbCustom").value) {
      $("dsKbErr").textContent = "";
      return;
    }
    if (!Number.isFinite(v) || v < 5 || v > 5000) {
      $("dsKbErr").textContent = T("dsKbErr");
      return;
    }
    $("dsKbErr").textContent = "";
    targetKB = v;
    clearChips("dsKb");
    scheduleOutput();
  });

  input("dsExact").addEventListener("change", () => {
    exact = input("dsExact").checked;
    scheduleOutput();
  });

  $("dsReset").addEventListener("click", () => {
    const ac = autoCorners(page());
    if (ac.corners.length === 4) setCorners(ac.corners, ac.detected);
  });

  $("dsRotate").addEventListener("click", () => {
    const p = page();
    if (!p.work || busy) return;
    void (async () => {
      busy = true;
      syncButtons();
      try {
        const old = p.work as HTMLCanvasElement;
        const rotated = document.createElement("canvas");
        rotated.width = old.height;
        rotated.height = old.width;
        const ctx = ctx2d(rotated);
        ctx.translate(rotated.width / 2, rotated.height / 2);
        ctx.rotate(Math.PI / 2);
        ctx.drawImage(old, -old.width / 2, -old.height / 2);
        // Corners rotate with the photo (90 deg clockwise), order preserved:
        // new TL = old BL, TR = old TL, BR = old TR, BL = old BR.
        const H = old.height;
        const rotPt = (pt: Pt): Pt => ({ x: H - pt.y, y: pt.x });
        if (p.corners.length === 4) {
          p.corners = [rotPt(p.corners[3]), rotPt(p.corners[0]), rotPt(p.corners[1]), rotPt(p.corners[2])];
        }
        p.work = rotated;
        sizeEditor();
        drawEditor();
        renderWarp();
        // Refresh img + drop preview from the rotated copy so Reset corners
        // (which detects on img) stays correct after a rotate.
        const blob = await c2b(rotated, 0.92);
        const r = await loadImg(blob);
        if (p.url) URL.revokeObjectURL(p.url);
        p.img = r.img;
        p.url = r.url;
        ($("dsDropImg") as HTMLImageElement).src = r.url;
      } catch {
        setMsg("dsMsg", T("dcLoadFail"), "warn");
      } finally {
        busy = false;
        syncButtons();
      }
    })();
  });

  $("dsAddBack").addEventListener("click", () => {
    if (!pages[0].out || busy) return;
    if (pages.length === 1) {
      pages.push(emptyPage());
      active = 1;
      showPage();
      setMsg("dsMsg", T("dsBackLabel"), "");
    } else {
      active = active === 0 ? 1 : 0;
      showPage();
      setMsg("dsMsg", "", "");
    }
    syncButtons();
  });

  // ---- downloads -----------------------------------------------------------

  $("dsJpg").addEventListener("click", () => {
    if (!page().out || busy) return;
    void (async () => {
      busy = true;
      syncButtons();
      try {
        const prep = await prepareJpg();
        if (!prep) return;
        downloadBlob(prep.blob, `document-scan-${baseName()}.jpg`);
        if (prep.blob.size > targetKB * 1024) {
          setMsg(
            "dsMsg",
            T("dsKbMiss")
              .replace("{kb}", String(targetKB))
              .replace("{got}", kbText(prep.blob.size)),
            "warn",
          );
        } else {
          setMsg(
            "dsMsg",
            T("dcDoneJpg")
              .replace("{w}", String(prep.w))
              .replace("{h}", String(prep.h))
              .replace("{kb}", kbText(prep.blob.size)),
            "good",
          );
        }
      } finally {
        busy = false;
        syncButtons();
      }
    })();
  });

  $("dsPng").addEventListener("click", () => {
    const p = page();
    if (!p.out || busy || customInvalid()) return;
    const sized = applyPreset(p.out);
    sized.toBlob((blob) => {
      if (blob) downloadBlob(blob, `document-scan-${baseName()}.png`);
    }, "image/png");
  });

  $("dsPdf").addEventListener("click", () => {
    if (busy || customInvalid()) return;
    void (async () => {
      busy = true;
      syncButtons();
      try {
        await ensureCoreLibs();
        if (!window.jspdf) {
          setMsg("dsMsg", T("libPdfMissing"), "warn");
          return;
        }
        const ready = pages.filter((p) => p.work && p.corners.length === 4);
        ready.forEach((p) => {
          p.out = warpPage(p);
        });
        const canvases = ready
          .map((p) => p.out)
          .filter((c): c is HTMLCanvasElement => !!c)
          .map((c) => applyPreset(c));
        if (!canvases.length) return;
        const doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
        const pw = doc.internal.pageSize.getWidth(); // 210
        const ph = doc.internal.pageSize.getHeight(); // 297
        const margin = 10;
        const fit = (cv: HTMLCanvasElement, x: number, y: number, bw: number, bh: number): void => {
          let dw: number;
          let dh: number;
          if (preset === "card" && cv.width > cv.height && 85.6 <= bw && 53.98 <= bh) {
            dw = 85.6; // true card size for print
            dh = 53.98;
          } else {
            const sc = Math.min(bw / cv.width, bh / cv.height);
            dw = cv.width * sc;
            dh = cv.height * sc;
          }
          doc.addImage(
            cv.toDataURL("image/jpeg", 0.92),
            "JPEG",
            x + (bw - dw) / 2,
            y + (bh - dh) / 2,
            dw,
            dh,
          );
        };
        if (pdfLayout === "sheet" && canvases.length === 2) {
          const halfH = (ph - 3 * margin) / 2;
          fit(canvases[0], margin, margin, pw - 2 * margin, halfH);
          fit(canvases[1], margin, 2 * margin + halfH, pw - 2 * margin, halfH);
          stampPdfFooterWatermark(doc);
        } else {
          canvases.forEach((cv, i) => {
            if (i > 0) doc.addPage();
            fit(cv, margin, margin, pw - 2 * margin, ph - 2 * margin);
            stampPdfFooterWatermark(doc);
          });
        }
        downloadBlob(doc.output("blob") as Blob, "document-scan.pdf");
        setMsg("dsMsg", preset === "card" ? T("dsPrintNote") : T("dcDonePdf"), "good");
      } finally {
        busy = false;
        syncButtons();
      }
    })();
  });

  // ---- OCR on the straightened crop ----------------------------------------

  $("dsOcrGo").addEventListener("click", () => {
    const p = page();
    if (!p.out || ocrBusy) return;
    void (async () => {
      ocrBusy = true;
      syncButtons();
      prog.hidden = false;
      prog.textContent = T("ocrLoadLib");
      setMsg("dsMsg", "");
      try {
        // OCR canvas: colour/grey warp (hard B&W hurts OCR), upscaled to
        // at least 1600 px wide so small card print stays readable.
        let src = p.out as HTMLCanvasElement;
        if (mode === "bw" && p.work) {
          src = warp(p.work, p.corners, "orig") ?? src;
        }
        const scale = Math.min(2, Math.max(1, 1600 / src.width));
        const ocrCv = document.createElement("canvas");
        ocrCv.width = Math.round(src.width * scale);
        ocrCv.height = Math.round(src.height * scale);
        ctx2d(ocrCv).drawImage(src, 0, 0, ocrCv.width, ocrCv.height);
        if (mode !== "grey") applyGrey(ocrCv);
        const blob = await c2b(ocrCv, 0.92);
        await loadScriptOnce(TESSERACT_SRC);
        const tess = (window as unknown as { Tesseract?: TessLib }).Tesseract;
        if (!tess) throw new Error("tesseract missing");
        const res = await tess.recognize(blob, lang, {
          logger: (m) => {
            if (m.status === "recognizing text") {
              prog.textContent = `${T("ocrReading")} ${Math.round((m.progress || 0) * 100)}%`;
            } else {
              prog.textContent = T("ocrPrep");
            }
          },
        });
        const out = (res.data.text || "").trim();
        text.value = out;
        if (out) {
          const words = out.split(/\s+/).filter(Boolean).length;
          $("dsTextStat").textContent = `${words} ${T("ocrWords")} · ${out.length} ${T("ocrChars")}`;
          setMsg("dsMsg", T("ocrDone"), "good");
          showToast(T("ocrDoneToast"));
        } else {
          $("dsTextStat").textContent = T("ocrWait");
          setMsg("dsMsg", T("ocrNoText"), "warn");
        }
      } catch {
        setMsg("dsMsg", T("ocrErrRun"), "warn");
      } finally {
        ocrBusy = false;
        prog.hidden = true;
        syncButtons();
      }
    })();
  });

  text.addEventListener("input", syncButtons);

  $("dsCopy").addEventListener("click", () => {
    const v = text.value;
    if (!v) return;
    void (async () => {
      try {
        await navigator.clipboard.writeText(v);
      } catch {
        text.select();
        document.execCommand("copy");
      }
      showToast(T("ocrCopied"));
    })();
  });

  $("dsTxt").addEventListener("click", () => {
    if (!text.value) return;
    downloadBlob(
      new Blob([text.value], { type: "text/plain;charset=utf-8" }),
      "document-text.txt",
    );
  });

  // ---- start over / language ----------------------------------------------

  $("dsStartOver").addEventListener("click", () => {
    pages.forEach((p) => {
      if (p.url) URL.revokeObjectURL(p.url);
    });
    pages = [emptyPage()];
    active = 0;
    mode = "colour";
    preset = "card";
    targetKB = 200;
    exact = false;
    lang = "eng+hin";
    pdfLayout = "pages";
    jpgCache = null;
    setChip("dsMode", mode);
    setChip("dsPreset", preset);
    setChip("dsKb", "200");
    setChip("dsLang", lang);
    setChip("dsPdfLayout", pdfLayout);
    ($("dsCustomRow") as HTMLElement).hidden = true;
    input("dsCustomW").value = "1011";
    input("dsCustomH").value = "638";
    input("dsKbCustom").value = "";
    input("dsExact").checked = false;
    input("dsFile").value = "";
    $("dsCustomErr").textContent = "";
    $("dsKbErr").textContent = "";
    text.value = "";
    $("dsTextStat").innerHTML = "";
    const span = document.createElement("span");
    span.setAttribute("data-i18n", "ocrWait");
    span.textContent = T("ocrWait");
    $("dsTextStat").appendChild(span);
    prog.hidden = true;
    setMsg("dsMsg", "");
    showPage();
    syncButtons();
  });

  onLangChange(() => {
    syncButtons(); // re-labels the back-side button in the new language
    scheduleOutput(); // output line is built in code, not data-i18n
  });

  syncButtons();
}
