import { ensureCoreLibs } from "./helpers";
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
    await Promise.race([
      ensureCoreLibs(),
      new Promise((resolve) => setTimeout(resolve, 8000)),
    ]);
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
  })();

  inits.set(root, promise);
  return promise;
}
