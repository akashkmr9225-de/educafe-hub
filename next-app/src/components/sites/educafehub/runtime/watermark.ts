let cachedLogo: HTMLImageElement | null = null;
let cachedLogoDataUrl: string | null = null;
let loadingStarted = false;

export function preloadWatermarkLogo(): void {
  if (typeof window === "undefined" || loadingStarted) return;
  loadingStarted = true;
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    cachedLogo = img;
    try {
      const c = document.createElement("canvas");
      c.width = 64;
      c.height = 64;
      const g = c.getContext("2d");
      if (g) {
        g.fillStyle = "#ffffff";
        g.fillRect(0, 0, 64, 64);
        g.globalAlpha = 0.55;
        g.drawImage(img, 0, 0, 64, 64);
        cachedLogoDataUrl = c.toDataURL("image/jpeg", 0.85);
      }
    } catch {
      // ignore canvas taint
    }
  };
  img.src = "/logo-160.webp";
}

if (typeof window !== "undefined") {
  preloadWatermarkLogo();
}

export interface CanvasWatermarkOpts {
  alpha?: number;
  logoSize?: number;
  fontSize?: number;
  marginX?: number;
  marginY?: number;
  align?: "right" | "center";
  label?: string;
}

/**
 * Draws a subtle EduCafe Hub logo + text watermark in the bottom margin/corner
 * of a canvas without covering the main content area.
 */
export function drawCanvasFooterWatermark(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  opts: CanvasWatermarkOpts = {},
): void {
  const alpha = opts.alpha ?? 0.42;
  const logoSize = opts.logoSize ?? Math.max(14, Math.min(30, Math.round(Math.min(width, height) * 0.022)));
  const fontSize = opts.fontSize ?? Math.max(11, Math.round(logoSize * 0.72));
  const marginX = opts.marginX ?? Math.max(10, Math.round(logoSize * 0.6));
  const marginY = opts.marginY ?? Math.max(8, Math.round(logoSize * 0.45));
  const label = opts.label ?? "EduCafe Hub";

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `600 ${fontSize}px 'Public Sans', sans-serif`;
  const textW = ctx.measureText(label).width;
  const gap = Math.max(5, Math.round(logoSize * 0.3));
  const hasLogo = Boolean(cachedLogo && cachedLogo.complete && cachedLogo.naturalWidth > 0);
  const totalW = (hasLogo ? logoSize + gap : 0) + textW;

  const startX =
    opts.align === "center" ? Math.round((width - totalW) / 2) : Math.round(width - marginX - totalW);
  const boxTop = Math.round(height - marginY - logoSize);

  if (hasLogo && cachedLogo) {
    ctx.drawImage(cachedLogo, startX, boxTop, logoSize, logoSize);
  }
  ctx.fillStyle = "#475569";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(label, startX + (hasLogo ? logoSize + gap : 0), boxTop + logoSize / 2);
  ctx.restore();
}

/**
 * Stamps a tiny muted EduCafe Hub logo + text in the bottom-right margin of the
 * current jsPDF page (safe margin area, never covering document content).
 */
export function stampPdfFooterWatermark(doc: JsPdfDoc): void {
  const pw = doc.internal.pageSize.getWidth();
  const ph = doc.internal.pageSize.getHeight();
  const marginR = 8;
  const yBaseline = ph - 3.2;

  if (cachedLogoDataUrl) {
    try {
      doc.addImage(cachedLogoDataUrl, "JPEG", pw - marginR - 23.5, ph - 6.2, 3.6, 3.6);
    } catch {
      // ignore if format unsupported
    }
  }
  const anyDoc = doc as unknown as {
    setFontSize?: (s: number) => void;
    setTextColor?: (r: number, g: number, b: number) => void;
    text?: (t: string, x: number, y: number, opts?: { align?: string }) => void;
  };
  if (anyDoc.setFontSize && anyDoc.setTextColor && anyDoc.text) {
    anyDoc.setFontSize(7.5);
    anyDoc.setTextColor(120, 130, 135);
    anyDoc.text("EduCafe Hub", pw - marginR, yBaseline, { align: "right" });
  }
}
