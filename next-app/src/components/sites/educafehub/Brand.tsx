import Link from "next/link";

export function Logo({ size = 42, className }: { size?: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/logo-160.webp"
      alt="EduCafe Hub logo"
      width={size}
      height={size}
      className={className}
      style={{ borderRadius: Math.max(6, Math.round(size * 0.22)), objectFit: "cover", display: "block", flexShrink: 0 }}
    />
  );
}

export function Wordmark() {
  return (
    <Link href="/" className="wordmark" aria-label="EduCafe Hub, home">
      <Logo size={42} className="wm-logo" />
      <span className="wm-name">
        Edu<span className="wm-cafe">Cafe</span> Hub
      </span>
      <span className="wm-tag" data-i18n="wmTag">One stop for school & cyber cafe work</span>
    </Link>
  );
}

export function FootBrand() {
  return (
    <Link href="/" className="foot-brand" aria-label="EduCafe Hub, home">
      <Logo size={36} />
      <h3>EduCafe Hub</h3>
    </Link>
  );
}

export function PreviewWatermark() {
  return (
    <div className="ec-wm-badge" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-160.webp" alt="" width={14} height={14} />
      <span>EduCafe Hub · Preview</span>
    </div>
  );
}
