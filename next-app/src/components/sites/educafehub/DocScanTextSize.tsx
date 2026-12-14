export function DocScanTextSizeTool() {
  return (
    <section id="doc-scan-text-size">
      <div className="sec-head">
        {/* Verify before deploy: set this to the registry length + 1 on the office clone. */}
        <span className="no">Tool 15</span>
        <h2 data-i18n="dsTitle">Document Scan, Text &amp; Size</h2>
      </div>
      <p className="sec-sub" data-i18n="dsDesc">One upload does the full job: corners found automatically, page straightened, text read in English and Hindi, download at the exact size and KB your form asks.</p>
      <p className="hint" data-i18n="dsTrust">✓ No sign-up &nbsp; ✓ No upload — file stays on your device &nbsp; ✓ Free, no watermark</p>
      <p className="hint" data-i18n="dsSteps">1. Photo dalo / Upload photo &nbsp;→&nbsp; 2. Corners check karo / Check corners &nbsp;→&nbsp; 3. Size-KB chun ke download / Pick size &amp; KB, download</p>
      <div className="card">
        <div className="grid2">
          <div>
            <div
              className="drop"
              id="dsDrop"
              tabIndex={0}
              role="button"
              data-i18n-aria="ariaDsDrop" aria-label="Upload a photo of a document"
            >
              <div className="big" data-i18n="ppDropBig">
                📷 Drop a photo here or click to choose
              </div>
              <p data-i18n="dsDropSub">
                Aadhaar card, certificate, marksheet — whole document in frame; a dark background works best
              </p>
              <img id="dsDropImg" className="dropimg" alt="" />
              <input type="file" id="dsFile" accept="image/*" />
            </div>
            <div className="fname" id="dsName" />
            <p className="hint" data-i18n="dsPasteHint">Tip: you can also paste a copied photo here (Ctrl+V), or tap the box to take a photo with the camera.</p>
            <p className="hint" data-i18n="dsPrivacy">
              🔒 Zero upload: your photo and text never leave this device. Only the free text-reading library downloads. On a shared cafe computer, delete your downloads after use.
            </p>
            <div className="field" style={{ marginTop: 16 }}>
              <label className="fl" data-i18n="dcCornersLabel">Document corners</label>
              <div className="dcstage" id="dsStage" hidden>
                <canvas id="dsCanvas" width={680} height={480} />
                <button type="button" className="dchandle" id="dsH0" data-i18n-aria="ariaDcCornerTl" aria-label="Top left corner — drag, or use arrow keys" />
                <button type="button" className="dchandle" id="dsH1" data-i18n-aria="ariaDcCornerTr" aria-label="Top right corner — drag, or use arrow keys" />
                <button type="button" className="dchandle" id="dsH2" data-i18n-aria="ariaDcCornerBr" aria-label="Bottom right corner — drag, or use arrow keys" />
                <button type="button" className="dchandle" id="dsH3" data-i18n-aria="ariaDcCornerBl" aria-label="Bottom left corner — drag, or use arrow keys" />
              </div>
              <p className="hint" data-i18n="dcDragHint">
                Drag the four corner dots onto the exact corners of the document. On a keyboard, Tab to a dot and move it with the arrow keys.
              </p>
              <div className="btnrow">
                <button type="button" className="btn ghost small" id="dsRotate" disabled data-i18n="dsRotateBtn">⟳ Rotate</button>
                <button type="button" className="btn ghost small" id="dsReset" disabled data-i18n="dcResetBtn">Reset corners</button>
                {/* Label is set by the runtime (Add back side / Edit front / Edit back), so no data-i18n here. */}
                <button type="button" className="btn ghost small" id="dsAddBack" disabled>＋ Add back side</button>
              </div>
            </div>
            <div className="field">
              <label className="fl" data-i18n="dcModeLabel">Document look</label>
              <div className="chips" id="dsMode">
                <button
                  type="button"
                  className="chip saf"
                  data-v="colour"
                  aria-pressed="true"
                  data-i18n="dsModeColour"
                >
                  Colour
                </button>
                <button
                  type="button"
                  className="chip"
                  data-v="grey"
                  aria-pressed="false"
                  data-i18n="dsModeGrey"
                >
                  Grey
                </button>
                <button
                  type="button"
                  className="chip"
                  data-v="bw"
                  aria-pressed="false"
                  data-i18n="dcModeBw"
                >
                  B&amp;W scan look
                </button>
              </div>
            </div>
          </div>
          <div className="prevcol">
            <div className="preview show">
              <canvas
                id="dsOut"
                width={620}
                height={400}
                style={{ maxHeight: 520, width: "auto", maxWidth: "100%" }}
              />
              <div className="stat" id="dsStat">
                <span data-i18n="dcWait">The straightened document will appear here</span>
              </div>
            </div>
            <div className="field" style={{ marginTop: 16 }}>
              <label className="fl" data-i18n="dsPresetLabel">Output size</label>
              <div className="chips" id="dsPreset">
                <button type="button" className="chip saf" data-v="card" aria-pressed="true" data-i18n="dsPresetCard">Aadhaar card 1011×638</button>
                <button type="button" className="chip" data-v="a4" aria-pressed="false" data-i18n="dsPresetA4">A4 scan 2480×3508</button>
                <button type="button" className="chip" data-v="card" aria-pressed="false" data-i18n="dsPresetPan">PAN card 1011×638</button>
                <button type="button" className="chip" data-v="passport" aria-pressed="false" data-i18n="dsPresetPassport">Passport 413×531</button>
                <button type="button" className="chip" data-v="custom" aria-pressed="false" data-i18n="dsPresetCustom">Custom</button>
                <button type="button" className="chip" data-v="free" aria-pressed="false" data-i18n="dsPresetFree">Original crop</button>
              </div>
              <div id="dsCustomRow" hidden style={{ marginTop: 10 }}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
                  <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span data-i18n="dsWidthLabel">Width (px)</span>
                    <input type="number" id="dsCustomW" defaultValue={1011} min={50} max={4000} inputMode="numeric" style={{ width: 96, minHeight: 44, fontSize: 16 }} />
                  </label>
                  <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span data-i18n="dsHeightLabel">Height (px)</span>
                    <input type="number" id="dsCustomH" defaultValue={638} min={50} max={4000} inputMode="numeric" style={{ width: 96, minHeight: 44, fontSize: 16 }} />
                  </label>
                </div>
                <p className="hint" id="dsCustomErr" />
              </div>
            </div>
            <div className="field">
              <label className="fl" data-i18n="dsKbLabel">File size (KB)</label>
              <div className="chips" id="dsKb">
                <button type="button" className="chip" data-v="20" aria-pressed="false">20 KB</button>
                <button type="button" className="chip" data-v="50" aria-pressed="false">50 KB</button>
                <button type="button" className="chip" data-v="100" aria-pressed="false">100 KB</button>
                <button type="button" className="chip saf" data-v="200" aria-pressed="true">200 KB</button>
                <button type="button" className="chip" data-v="300" aria-pressed="false">300 KB</button>
                <button type="button" className="chip" data-v="500" aria-pressed="false">500 KB</button>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", marginTop: 10 }}>
                <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span data-i18n="dsKbCustomLabel">Custom KB</span>
                  <input type="number" id="dsKbCustom" min={5} max={5000} inputMode="numeric" style={{ width: 96, minHeight: 44, fontSize: 16 }} />
                </label>
                <label style={{ display: "flex", gap: 8, alignItems: "center", minHeight: 44 }}>
                  <input type="checkbox" id="dsExact" style={{ width: 20, height: 20 }} />
                  <span data-i18n="dsKbExact">Exact size (pad up)</span>
                </label>
              </div>
              <p className="hint" id="dsKbErr" />
              <div className="stat" id="dsOutLine" />
            </div>
            <div className="btnrow">
              <button type="button" className="btn saf" id="dsJpg" disabled data-i18n="dcJpgBtn">⬇ Download JPG</button>
              <button type="button" className="btn ghost" id="dsPng" disabled data-i18n="dsPngBtn">Download PNG</button>
              <button type="button" className="btn ghost" id="dsPdf" disabled data-i18n="dcPdfBtn">Download PDF</button>
            </div>
            <div className="field" id="dsPdfLayoutRow" hidden>
              <label className="fl" data-i18n="dsPdfLayoutLabel">PDF layout</label>
              <div className="chips" id="dsPdfLayout">
                <button type="button" className="chip saf" data-v="pages" aria-pressed="true" data-i18n="dsPdfPages">Two pages</button>
                <button type="button" className="chip" data-v="sheet" aria-pressed="false" data-i18n="dsPdfSheet">Both on one A4 sheet</button>
              </div>
            </div>
            <div className="msg" id="dsMsg" />
            <p className="hint" id="dsInfo" />
            <div className="field">
              <label className="fl" data-i18n="ocrLangLabel">Text language</label>
              <div className="chips" id="dsLang">
                <button
                  type="button"
                  className="chip saf"
                  data-v="eng+hin"
                  aria-pressed="true"
                  data-i18n="ocrLangBoth"
                >
                  English + Hindi
                </button>
                <button
                  type="button"
                  className="chip"
                  data-v="eng"
                  aria-pressed="false"
                  data-i18n="ocrLangEn"
                >
                  English
                </button>
                <button
                  type="button"
                  className="chip"
                  data-v="hin"
                  aria-pressed="false"
                  data-i18n="ocrLangHi"
                >
                  Hindi
                </button>
              </div>
              <div className="btnrow">
                <button type="button" className="btn saf" id="dsOcrGo" disabled data-i18n="dsOcrBtn">Read text from document</button>
              </div>
              <div className="stat" id="dsProg" hidden />
              <label className="fl" data-i18n="ocrTextLabel" style={{ marginTop: 12 }}>Extracted text</label>
              <textarea
                id="dsText"
                rows={10}
                data-i18n-aria="ariaOcrText" aria-label="Extracted text — you can edit it before copying"
              />
              <div className="stat" id="dsTextStat">
                <span data-i18n="ocrWait">The text from your photo will appear here</span>
              </div>
              <p className="hint" data-i18n="dsOcrHint">
                Printed text only, handwriting is weak — check every number before using it.
              </p>
              <div className="btnrow">
                <button type="button" className="btn ghost" id="dsCopy" disabled data-i18n="ocrCopyBtn">Copy text</button>
                <button type="button" className="btn ghost" id="dsTxt" disabled data-i18n="ocrDlBtn">⬇ Download .txt</button>
                <button type="button" className="btn ghost" id="dsStartOver" data-i18n="dsStartOverBtn">Start over</button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <h3 data-i18n="dsFaqTitle">Common questions</h3>
        <p><strong data-i18n="dsFaq1Q">What size for Aadhaar / PAN upload?</strong><br /><span data-i18n="dsFaq1A">Card preset 1011×638 px at 300 DPI. Most portals accept 50–200 KB JPG — pick the KB chip your form asks.</span></p>
        <p><strong data-i18n="dsFaq2Q">Is my Aadhaar uploaded anywhere?</strong><br /><span data-i18n="dsFaq2A">No. Crop, text reading and resize all run in your browser. Nothing is sent to any server.</span></p>
        <p><strong data-i18n="dsFaq3Q">Front and back in one file?</strong><br /><span data-i18n="dsFaq3A">Yes — Add back side, then Download PDF: two pages, or both on one A4 sheet for printing.</span></p>
        <p><strong data-i18n="dsFaq4Q">Hindi text reading?</strong><br /><span data-i18n="dsFaq4A">Yes, English + Hindi together. Printed text only — always check numbers before using them.</span></p>
      </div>
    </section>
  );
}