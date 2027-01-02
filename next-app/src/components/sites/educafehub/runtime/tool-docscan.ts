import { stampPdfFooterWatermark } from "./watermark";
import {
  $,
  chipGroup,
  ctx2d,
  ensureLibs,
  downloadBlob,
  fmtSize,
  input,
  loadImg,
  setHTML,
  setMsg,
  wireDrop,
} from "./helpers";
import { T } from "./state";

interface DocScanState {
  img: HTMLImageElement | null;
  file: File | null;
  mode: "bw" | "grey" | "color";
  paper: string;
  quality: number;
  objectUrl: string | null;
  outCanvas: HTMLCanvasElement | null;
}

const PAPER_SIZES_MM: Record<string, { w: number; h: number }> = {
  a4: { w: 210, h: 297 },
  a3: { w: 297, h: 420 },
  a5: { w: 148, h: 210 },
  letter: { w: 215.9, h: 279.4 },
  legal: { w: 215.9, h: 355.6 },
};

const PAPER_LABELS: Record<string, string> = {
  a4: "A4 (210 × 297 mm)",
  a3: "A3 (297 × 420 mm)",
  a5: "A5 (148 × 210 mm)",
  letter: "Letter (215.9 × 279.4 mm)",
  legal: "Legal (215.9 × 355.6 mm)",
};

export function initDocScan(): void {
  if (!document.getElementById("doc-scan")) return;
  const ds: DocScanState = {
    img: null,
    file: null,
    mode: "bw",
    paper: "a4",
    quality: 300,
    objectUrl: null,
    outCanvas: null,
  };

  ds.mode = (chipGroup("dsMode", (v) => {
    ds.mode = (v as DocScanState["mode"]) || "bw";
    $("dsMode")
      .querySelectorAll<HTMLElement>(".chip")
      .forEach((ch) => ch.classList.toggle("saf", ch.getAttribute("data-v") === ds.mode));
    renderOut();
  }) as DocScanState["mode"]) || "bw";

  const paperSel = input("dsPaper");
  ds.paper = paperSel.value || "a4";
  paperSel.addEventListener("change", () => {
    ds.paper = paperSel.value;
    renderOut();
  });

  const qualitySel = input("dsQuality");
  ds.quality = parseInt(qualitySel.value, 10) || 300;
  qualitySel.addEventListener("change", () => {
    ds.quality = parseInt(qualitySel.value, 10) || 300;
    renderOut();
  });

  wireDrop("dsDrop", "dsFile", (f) => {
    if (!f.type.startsWith("image/") && !/\.(jpe?g|png)$/i.test(f.name)) {
      setMsg("dsMsg", T("dsBadType"), "warn");
      return;
    }
    loadImg(f)
      .then((r) => {
        if (ds.objectUrl) URL.revokeObjectURL(ds.objectUrl);
        ds.img = r.img;
        ds.file = f;
        ds.objectUrl = r.url;
        ($("dsDropImg") as HTMLImageElement).src = r.url;
        $("dsDrop").classList.add("hasimg");
        $("dsName").textContent = `✔ ${f.name}`;
        (input("dsJpg") as HTMLButtonElement).disabled = false;
        (input("dsPdf") as HTMLButtonElement).disabled = false;
        (input("dsPrint") as HTMLButtonElement).disabled = false;
        setMsg("dsMsg", "");
        renderOut();
      })
      .catch(() => {
        setMsg("dsMsg", T("fileNotImage"), "warn");
      });
  });

  function applyScanFilter(
    src: HTMLImageElement,
    cv: HTMLCanvasElement,
    mode: "bw" | "grey" | "color"
  ): void {
    const ctx = ctx2d(cv);
    cv.width = src.naturalWidth;
    cv.height = src.naturalHeight;
    ctx.drawImage(src, 0, 0);
    const imgData = ctx.getImageData(0, 0, cv.width, cv.height);
    const data = imgData.data;

    if (mode === "bw" || mode === "grey") {
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        data[i] = data[i + 1] = data[i + 2] = gray;
      }
    }

    if (mode === "bw") {
      let sum = 0;
      for (let i = 0; i < data.length; i += 4) sum += data[i];
      const avg = sum / (data.length / 4);
      const threshold = Math.min(200, avg + 30);
      for (let i = 0; i < data.length; i += 4) {
        const v = data[i] > threshold ? 255 : 0;
        data[i] = data[i + 1] = data[i + 2] = v;
      }
      for (let i = 0; i < data.length; i += 4) {
        const v = data[i];
        if (v > 128) {
          data[i] = data[i + 1] = data[i + 2] = 255;
        } else {
          data[i] = data[i + 1] = data[i + 2] = 20;
        }
      }
    }

    ctx.putImageData(imgData, 0, 0);

    if (mode === "color") {
      const sharpenKernel = [0, -1, 0, -1, 5, -1, 0, -1, 0];
      const tempCanvas = document.createElement("canvas");
      tempCanvas.width = cv.width;
      tempCanvas.height = cv.height;
      const tctx = ctx2d(tempCanvas);
      tctx.drawImage(cv, 0, 0);
      const srcData = tctx.getImageData(0, 0, cv.width, cv.height);
      const dstData = ctx.createImageData(cv.width, cv.height);
      const sw = cv.width;
      const sh = cv.height;
      const sd = srcData.data;
      const dd = dstData.data;
      for (let y = 1; y < sh - 1; y++) {
        for (let x = 1; x < sw - 1; x++) {
          let r = 0,
            g = 0,
            b = 0;
          let ki = 0;
          for (let ky = -1; ky <= 1; ky++) {
            for (let kx = -1; kx <= 1; kx++) {
              const px = ((y + ky) * sw + (x + kx)) * 4;
              const w = sharpenKernel[ki++];
              r += sd[px] * w;
              g += sd[px + 1] * w;
              b += sd[px + 2] * w;
            }
          }
          const di = (y * sw + x) * 4;
          dd[di] = Math.max(0, Math.min(255, r));
          dd[di + 1] = Math.max(0, Math.min(255, g));
          dd[di + 2] = Math.max(0, Math.min(255, b));
          dd[di + 3] = 255;
        }
      }
      for (let y = 0; y < sh; y++) {
        for (let x = 0; x < sw; x++) {
          if (y === 0 || y === sh - 1 || x === 0 || x === sw - 1) {
            const di = (y * sw + x) * 4;
            dd[di] = sd[di];
            dd[di + 1] = sd[di + 1];
            dd[di + 2] = sd[di + 2];
            dd[di + 3] = 255;
          }
        }
      }
      ctx.putImageData(dstData, 0, 0);
    }
  }

  function renderOut(): void {
    if (!ds.img) return;
    const cv = canvas("dsOut");
    applyScanFilter(ds.img, cv, ds.mode);
    ds.outCanvas = cv;

    const paper = PAPER_SIZES_MM[ds.paper] || PAPER_SIZES_MM.a4;
    const DPI = ds.quality;
    const MM = DPI / 25.4;
    const pw = Math.round(paper.w * MM);
    const ph = Math.round(paper.h * MM);

    const margin = 8 * MM;
    const aw = pw - 2 * margin;
    const ah = ph - 2 * margin;
    const sc = Math.min(aw / cv.width, ah / cv.height);
    const dw = cv.width * sc;
    const dh = cv.height * sc;
    const dx = (pw - dw) / 2;
    const dy = (ph - dh) / 2;

    const pageOut = $("dsPageOut") as HTMLCanvasElement;
    pageOut.width = pw;
    pageOut.height = ph;
    const pageCtx = ctx2d(pageOut);
    pageCtx.fillStyle = "#ffffff";
    pageCtx.fillRect(0, 0, pw, ph);
    pageCtx.drawImage(cv, dx, dy, dw, dh);

    const pageTitle = document.getElementById("dsPageTitle");
    if (pageTitle) pageTitle.textContent = `Page preview at ${DPI} DPI`;

    const modeKey =
      ds.mode === "color" ? "dsModeColour" : ds.mode === "grey" ? "dsModeGrey" : "dsModeBw";
    setHTML(
      "dsStat",
      `<span>${T("dsScanDone")}</span><span class='good'>${PAPER_LABELS[ds.paper]}</span><span>${DPI} DPI · ${pw}×${ph} px</span><span>${T(modeKey)}</span>`
    );
  }

  input("dsJpg").addEventListener("click", async () => {
    if (!ds.outCanvas) return;
    const cv = document.createElement("canvas");
    const paper = PAPER_SIZES_MM[ds.paper] || PAPER_SIZES_MM.a4;
    const DPI = ds.quality;
    const MM = DPI / 25.4;
    const pw = Math.round(paper.w * MM);
    const ph = Math.round(paper.h * MM);
    cv.width = pw;
    cv.height = ph;
    const ctx = ctx2d(cv);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, pw, ph);
    const margin = 8 * MM;
    const aw = pw - 2 * margin;
    const ah = ph - 2 * margin;
    const sc = Math.min(aw / ds.outCanvas.width, ah / ds.outCanvas.height);
    const dw = ds.outCanvas.width * sc;
    const dh = ds.outCanvas.height * sc;
    const dx = (pw - dw) / 2;
    const dy = (ph - dh) / 2;
    ctx.drawImage(ds.outCanvas, dx, dy, dw, dh);
    const blob = await new Promise<Blob | null>((res) => cv.toBlob(res, "image/jpeg", 0.92));
    if (!blob) return;
    downloadBlob(blob, `docscan-${ds.paper}-${ds.mode}-${Date.now().toString(36)}.jpg`);
    setMsg("dsMsg", T("dsJpgDone").replace("{size}", fmtSize(blob.size)), "good");
  });

  input("dsPdf").addEventListener("click", async () => {
    if (!ds.outCanvas) return;
    await ensureLibs("jspdf");
    if (!window.jspdf) {
      setMsg("dsMsg", T("libPdfMissing"), "warn");
      return;
    }
    const JsPDF = window.jspdf.jsPDF;
    const paper = PAPER_SIZES_MM[ds.paper] || PAPER_SIZES_MM.a4;
    const orient = paper.w > paper.h ? "landscape" : "portrait";
    const doc = new JsPDF({ unit: "mm", format: [paper.w, paper.h], orientation: orient });
    const cv = document.createElement("canvas");
    const DPI = ds.quality;
    const MM = DPI / 25.4;
    const pw = Math.round(paper.w * MM);
    const ph = Math.round(paper.h * MM);
    cv.width = pw;
    cv.height = ph;
    const ctx = ctx2d(cv);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, pw, ph);
    const margin = 8 * MM;
    const aw = pw - 2 * margin;
    const ah = ph - 2 * margin;
    const sc = Math.min(aw / ds.outCanvas.width, ah / ds.outCanvas.height);
    const dw = ds.outCanvas.width * sc;
    const dh = ds.outCanvas.height * sc;
    const dx = (pw - dw) / 2;
    const dy = (ph - dh) / 2;
    ctx.drawImage(ds.outCanvas, dx, dy, dw, dh);
    doc.addImage(cv.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, paper.w, paper.h);
    stampPdfFooterWatermark(doc);
    const blob = doc.output("blob");
    downloadBlob(blob, `docscan-${ds.paper}-${ds.mode}-${Date.now().toString(36)}.pdf`);
    setMsg("dsMsg", T("dsPdfDone").replace("{size}", fmtSize(blob.size)), "good");
  });

  input("dsPrint").addEventListener("click", () => {
    const printCanvas = $("dsPageOut") as HTMLCanvasElement;
    if (!printCanvas || !ds.outCanvas) {
      setMsg("dsMsg", T("dsPrintNeedScan"), "warn");
      return;
    }
    const printWin = window.open("", "_blank");
    if (!printWin) {
      setMsg("dsMsg", T("dsPrintBlocked"), "warn");
      return;
    }
    const paper = PAPER_SIZES_MM[ds.paper] || PAPER_SIZES_MM.a4;
    printWin.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>${T("dsPrintTitle")}</title>
        <style>
          @media print {
            @page { size: ${paper.w}mm ${paper.h}mm; margin: 0; }
            body { margin: 0; padding: 0; background: #fff; }
            img { width: ${paper.w}mm; height: ${paper.h}mm; display: block; }
          }
          @media screen {
            body { margin: 0; padding: 20px; background: #f0f0f0; display: flex; justify-content: center; }
            img { max-width: 100%; max-height: 90vh; box-shadow: 0 4px 20px rgba(0,0,0,0.15); }
            .hint { text-align: center; margin-top: 16px; color: #666; font-family: system-ui; }
          }
        </style>
      </head>
      <body>
        <img src="${printCanvas.toDataURL("image/png")}" alt="${T("dsPrintAlt")}" />
        <p class="hint">${T("dsPrintHint")}</p>
        <script>
          window.onload = function() { window.print(); };
        </script>
      </body>
      </html>
    `);
    printWin.document.close();
    setMsg("dsMsg", T("dsPrintSent"), "good");
  });

  function canvas(id: string): HTMLCanvasElement {
    return document.getElementById(id) as HTMLCanvasElement;
  }
}