import { setLang, store } from "./state";
import { initAppShell } from "./app-shell";
import { initDocCrop } from "./tool-doccrop";
import { initOcr } from "./tool-ocr";
import { initDocScanTextSize } from "./tool-docscan-text-size";
import { initDocScan } from "./tool-docscan";
import { initReceipt } from "./tool-receipt";

import { initConverter, initFileTools, initImageToPdf, initPdfCompress } from "./tools-pdf";
import { initMarks } from "./tools-calc";
import {
  initCompressor,
  initJoiner,
  initKb,
  initPassport,
  initSignature,
} from "./tools-photo";

const inits = new WeakMap<HTMLElement, Promise<void>>();

function run(name: string, fn: () => void): void {
  try {
    fn();
  } catch (err) {
    console.error(`[educafe] ${name} failed`, err);
  }
}


// Accessibility: give every visible input/select/textarea a programmatic
// name from its nearby visible label or placeholder (no visual change).
function labelInputs(root: HTMLElement): void {
  root.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input,select,textarea").forEach((el) => {
    if (el.getAttribute("aria-label") || el.getAttribute("aria-labelledby")) return;
    if (el.id && root.querySelector(`label[for="${CSS.escape(el.id)}"]`)) return;
    if (el.closest("label")) return;
    const field = el.closest(".field,.row,div");
    const lab = field?.querySelector("label,.fl,.lbl");
    const text = (lab?.textContent || (el as HTMLInputElement).placeholder || el.id || "").trim().replace(/\s+/g, " ");
    if (text) el.setAttribute("aria-label", text);
  });
}

export function initEduCafe(): Promise<void> {
  const root = document.getElementById("top");
  if (!root) return Promise.resolve();
  const existing = inits.get(root);
  if (existing) return existing;

  const promise = (async () => {
    // Apply the saved language first, before the library wait, so a Hindi
    // visitor sees Hindi right away instead of the English fallback text.
    try {
      setLang(store.get<string>("educafehub_lang") === "hi" ? "hi" : "en");
    } catch {
      // language application must never block the tools
    }
    const runIf = (id: string, name: string, fn: () => void): void => {
      if (document.getElementById(id)) run(name, fn);
    };
    runIf("passport", "passport", initPassport);
    runIf("doc-crop", "doc-crop", initDocCrop);
    runIf("photo-ocr", "photo-ocr", initOcr);
    runIf("doc-scan-text-size", "doc-scan-text-size", initDocScanTextSize);
    runIf("kb", "kb", initKb);
    runIf("signature", "signature", initSignature);
    runIf("joiner", "joiner", initJoiner);
    runIf("doc-scan", "document-scanner", initDocScan);
    runIf("pdf", "image-to-pdf", initImageToPdf);
    runIf("pdfcompress", "pdf-compress", initPdfCompress);
    runIf("compress", "compressor", initCompressor);
    runIf("marks", "marks", initMarks);
    runIf("filetools", "file-tools", initFileTools);
    runIf("converter", "converter", initConverter);
    runIf("receipt", "receipt", initReceipt);
    run("app-shell", initAppShell);
    labelInputs(root);
    let labelTimer = 0;
    new MutationObserver(() => { window.clearTimeout(labelTimer); labelTimer = window.setTimeout(() => labelInputs(root), 300); }).observe(root, { childList: true, subtree: true });
  })();

  inits.set(root, promise);
  return promise;
}
