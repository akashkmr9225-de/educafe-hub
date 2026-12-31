import site from "@/content/site.json";

export function HomeHeroVisual() {
  return (
    <div className="home-visual" role="region" aria-labelledby="home-visual-title">
      <div className="home-visual-head">
        <span className="home-visual-head-title" id="home-visual-title">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden="true">
            <rect x="3" y="3" width="7" height="7" />
            <rect x="14" y="3" width="7" height="7" />
            <rect x="3" y="14" width="7" height="7" />
            <rect x="14" y="14" width="7" height="7" />
          </svg>
          <span className="en-only">{site.home.previewHeader.en}</span>
          <span className="hi-only">{site.home.previewHeader.hi}</span>
        </span>
        <span className="home-visual-spec">EN / हिंदी</span>
      </div>

      <div className="home-visual-grid">
        <div className="home-mock">
          <div className="home-mock-art" aria-hidden="true">
            <svg viewBox="0 0 120 74" width="120" height="74" role="presentation">
              <rect x="2" y="2" width="116" height="70" rx="4" fill="#eef3f0" stroke="#b9c8bd" strokeWidth="1.5" />
              {[10, 38, 66, 94].map((x) => (
                <g key={x}>
                  <rect x={x} y="12" width="20" height="24" rx="2" fill="#ffffff" stroke="#0b6e5d" strokeWidth="1.2" />
                  <circle cx={x + 10} cy="21" r="3.8" fill="#0b6e5d" />
                  <path d={`M${x + 4} 33c0-3.2 2.7-5 6-5s6 1.8 6 5`} fill="#0b6e5d" />
                </g>
              ))}
              {[10, 38, 66, 94].map((x) => (
                <g key={`b${x}`}>
                  <rect x={x} y="41" width="20" height="24" rx="2" fill="#ffffff" stroke="#0b6e5d" strokeWidth="1.2" />
                  <circle cx={x + 10} cy="50" r="3.8" fill="#0b6e5d" />
                  <path d={`M${x + 4} 62c0-3.2 2.7-5 6-5s6 1.8 6 5`} fill="#0b6e5d" />
                </g>
              ))}
            </svg>
          </div>
          <div className="home-mock-text">
            <strong>
              <span className="en-only">{site.home.previewPassportTitle.en}</span>
              <span className="hi-only">{site.home.previewPassportTitle.hi}</span>
            </strong>
            <span>
              <span className="en-only">{site.home.previewPassportMeta.en}</span>
              <span className="hi-only">{site.home.previewPassportMeta.hi}</span>
            </span>
          </div>
        </div>

        <div className="home-mock">
          <div className="home-mock-art" aria-hidden="true">
            <svg viewBox="0 0 120 74" width="120" height="74" role="presentation">
              <rect x="2" y="2" width="116" height="70" rx="4" fill="#eef3f0" stroke="#b9c8bd" strokeWidth="1.5" />
              <rect x="12" y="14" width="96" height="14" rx="2" fill="#ffffff" stroke="#d3ddd5" strokeWidth="1.2" />
              <text x="60" y="25" textAnchor="middle" fill="#0b6e5d" fontSize="11" fontWeight="700" fontFamily="system-ui, sans-serif">50 KB</text>
              <rect x="12" y="38" width="96" height="10" rx="2" fill="#d3ddd5" />
              <rect x="12" y="38" width="64" height="10" rx="2" fill="#0b6e5d" />
              <line x1="76" y1="34" x2="76" y2="52" stroke="#cf4307" strokeWidth="2" />
              <rect x="12" y="55" width="26" height="10" rx="2" fill="#dff0e9" stroke="#0b6e5d" strokeWidth="1" />
              <text x="25" y="63" textAnchor="middle" fill="#084c40" fontSize="7" fontWeight="700" fontFamily="system-ui, sans-serif">JPG</text>
              <rect x="44" y="55" width="28" height="10" rx="2" fill="#ffffff" stroke="#b9c8bd" strokeWidth="1" />
              <text x="58" y="63" textAnchor="middle" fill="#50625a" fontSize="7" fontWeight="700" fontFamily="system-ui, sans-serif">PNG</text>
              <rect x="78" y="55" width="30" height="10" rx="2" fill="#ffffff" stroke="#b9c8bd" strokeWidth="1" />
              <text x="93" y="63" textAnchor="middle" fill="#50625a" fontSize="7" fontWeight="700" fontFamily="system-ui, sans-serif">WebP</text>
            </svg>
          </div>
          <div className="home-mock-text">
            <strong>
              <span className="en-only">{site.home.previewKbTitle.en}</span>
              <span className="hi-only">{site.home.previewKbTitle.hi}</span>
            </strong>
            <span>
              <span className="en-only">{site.home.previewKbMeta.en}</span>
              <span className="hi-only">{site.home.previewKbMeta.hi}</span>
            </span>
          </div>
        </div>

        <div className="home-mock">
          <div className="home-mock-art" aria-hidden="true">
            <svg viewBox="0 0 120 74" width="120" height="74" role="presentation">
              <rect x="2" y="2" width="116" height="70" rx="4" fill="#eef3f0" stroke="#b9c8bd" strokeWidth="1.5" />
              <rect x="10" y="16" width="100" height="42" rx="3" fill="#ffffff" stroke="#0b6e5d" strokeWidth="1.3" strokeDasharray="4 3" />
              <path d="M22 44c6-16 11-18 14-4 2 8 6-14 13-12 5 2 3 14 9 12 6-2 9-9 15-8 5 1 6 7 12 5 4-1 9-4 13-3" fill="none" stroke="#152420" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              <line x1="20" y1="51" x2="100" y2="51" stroke="#d3ddd5" strokeWidth="1.2" />
            </svg>
          </div>
          <div className="home-mock-text">
            <strong>
              <span className="en-only">{site.home.previewSignTitle.en}</span>
              <span className="hi-only">{site.home.previewSignTitle.hi}</span>
            </strong>
            <span>
              <span className="en-only">{site.home.previewSignMeta.en}</span>
              <span className="hi-only">{site.home.previewSignMeta.hi}</span>
            </span>
          </div>
        </div>

        <div className="home-mock">
          <div className="home-mock-art" aria-hidden="true">
            <svg viewBox="0 0 120 74" width="120" height="74" role="presentation">
              <rect x="2" y="2" width="116" height="70" rx="4" fill="#eef3f0" stroke="#b9c8bd" strokeWidth="1.5" />
              <rect x="40" y="12" width="44" height="54" rx="2" fill="#dff0e9" stroke="#0b6e5d" strokeWidth="1.2" />
              <rect x="34" y="8" width="44" height="54" rx="2" fill="#ffffff" stroke="#0b6e5d" strokeWidth="1.4" />
              <rect x="41" y="15" width="30" height="6" rx="1" fill="#cf4307" />
              <text x="56" y="20" textAnchor="middle" fill="#ffffff" fontSize="5.2" fontWeight="700" fontFamily="system-ui, sans-serif">PDF</text>
              <line x1="41" y1="29" x2="71" y2="29" stroke="#b9c8bd" strokeWidth="2.4" />
              <line x1="41" y1="36" x2="67" y2="36" stroke="#b9c8bd" strokeWidth="2.4" />
              <line x1="41" y1="43" x2="71" y2="43" stroke="#b9c8bd" strokeWidth="2.4" />
              <line x1="41" y1="50" x2="58" y2="50" stroke="#0b6e5d" strokeWidth="2.4" />
            </svg>
          </div>
          <div className="home-mock-text">
            <strong>
              <span className="en-only">{site.home.previewPdfTitle.en}</span>
              <span className="hi-only">{site.home.previewPdfTitle.hi}</span>
            </strong>
            <span>
              <span className="en-only">{site.home.previewPdfMeta.en}</span>
              <span className="hi-only">{site.home.previewPdfMeta.hi}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
