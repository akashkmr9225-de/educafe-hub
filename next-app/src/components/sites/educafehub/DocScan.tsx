export function DocScanTool() {
  return (
    <section id="doc-scan">
      <div className="sec-head">
        <span className="no">Tool 14</span>
        <h2>Document Scanner</h2>
      </div>
      <p className="sec-sub">
        Upload a photo of any document and turn it into a clean, sharp scan — choose B&amp;W, Grey or Colour Enhanced, pick the paper size, then download or print at 300 DPI.
      </p>
      <div className="card">
        <div className="grid2">
          <div>
            <div
              className="drop"
              id="dsDrop"
              tabIndex={0}
              role="button"
              data-i18n-aria="ariaDsDrop"
              aria-label="Upload a photo of a document to scan"
            >
              <div className="big">
                📷 Drop a document photo here or click to choose
              </div>
              <p>JPG / PNG — the whole document in frame, taken from above</p>
              <img id="dsDropImg" className="dropimg" alt="" />
              <input type="file" id="dsFile" accept="image/jpeg,image/png" />
            </div>
            <div className="fname" id="dsName" />
            <div className="field" style={{ marginTop: 16 }}>
              <label className="fl">Scan mode</label>
              <div className="chips" id="dsMode" role="group" aria-label="Scan mode">
                <button
                  type="button"
                  className="chip saf"
                  data-v="bw"
                  aria-pressed="true"
                >
                  B&amp;W Scan
                </button>
                <button
                  type="button"
                  className="chip"
                  data-v="grey"
                  aria-pressed="false"
                >
                  Grey
                </button>
                <button
                  type="button"
                  className="chip"
                  data-v="color"
                  aria-pressed="false"
                >
                  Colour Enhanced
                </button>
              </div>
            </div>
            <div className="field" style={{ marginTop: 16 }}>
              <label className="fl">Paper size</label>
              <select id="dsPaper" className="sel" aria-label="Paper size">
                <option value="a4">A4 (210 × 297 mm)</option>
                <option value="a3">A3 (297 × 420 mm)</option>
                <option value="a5">A5 (148 × 210 mm)</option>
                <option value="letter">Letter (215.9 × 279.4 mm)</option>
                <option value="legal">Legal (215.9 × 355.6 mm)</option>
              </select>
            </div>
            <div className="field" style={{ marginTop: 16 }}>
              <label className="fl">Print quality</label>
              <select id="dsQuality" className="sel" aria-label="Print quality" defaultValue="300">
                <option value="300">High — 300 DPI</option>
                <option value="200">Normal — 200 DPI</option>
                <option value="150">Draft — 150 DPI</option>
              </select>
            </div>
          </div>
          <div className="prevcol">
            <div className="preview show">
              <h3>Scanned preview</h3>
              <canvas
                id="dsOut"
                width={620}
                height={800}
                style={{ maxHeight: 400, width: "auto", maxWidth: "100%" }}
              />
              <h3 style={{ marginTop: 16 }}>Page preview at 300 DPI</h3>
              <canvas
                id="dsPageOut"
                width={2480}
                height={3508}
                style={{ maxHeight: 400, width: "auto", maxWidth: "100%", border: "1px solid var(--line)" }}
              />
              <div className="stat" id="dsStat">
                <span>Upload a photo to see the scan preview</span>
              </div>
            </div>
            <div className="btnrow" style={{ marginTop: 12 }}>
              <button type="button" className="btn saf" id="dsJpg" disabled>⬇ Download JPG</button>
              <button type="button" className="btn" id="dsPdf" disabled>⬇ Download PDF</button>
              <button type="button" className="btn ghost" id="dsPrint" disabled>🖨️ Print</button>
            </div>
            <div className="msg" id="dsMsg" />
            <p className="hint">
              When printing, choose "Actual size / 100%" in the printer settings — not "Fit to page", or the size will change.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// Helper to get paper label for preview title (will be updated by runtime)
const dsPaperLabel = "A4";