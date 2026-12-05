// Geometry helpers — ported from the BAGVERSE build.
// Every measurement reads the CURRENT dish's photograph, never the
// photograph still sitting in an <img> whose src was just reassigned.

export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface NatSize {
  w: number;
  h: number;
}

/** The rect an image actually paints inside a frame under object-fit: contain. */
export function containRect(
  frameRect: Rect,
  img: { naturalWidth: number; naturalHeight: number } | null,
): Rect {
  if (!img || !img.naturalWidth || !img.naturalHeight) return frameRect;
  const s = Math.min(frameRect.width / img.naturalWidth, frameRect.height / img.naturalHeight);
  const w = img.naturalWidth * s;
  const h = img.naturalHeight * s;
  return {
    left: frameRect.left + (frameRect.width - w) / 2,
    top: frameRect.top + (frameRect.height - h) / 2,
    width: w,
    height: h,
  };
}

/** Expand a rect to the photograph's own aspect, centred, so it covers the rect. */
export function aspectBox(
  rect: Rect,
  img: { naturalWidth: number; naturalHeight: number } | null,
): Rect {
  if (!img || !img.naturalWidth || !img.naturalHeight) return rect;
  const a = img.naturalWidth / img.naturalHeight;
  let w = rect.width;
  let h = w / a;
  if (h < rect.height) {
    h = rect.height;
    w = h * a;
  }
  return {
    left: rect.left + (rect.width - w) / 2,
    top: rect.top + (rect.height - h) / 2,
    width: w,
    height: h,
  };
}

export interface BannerWorld {
  bannerNat: [number, number];
  dishBox: [number, number, number, number];
}

/**
 * Locate the signature dish painted inside the banner photograph on screen
 * (the banner is object-fit: cover inside its layer, breathing at a
 * nominal Ken Burns scale of 1.03), so the click zone, the name/price
 * caption and both flight endpoints all track the real dish in the
 * photograph — never a second dish.
 */
export function bannerDishRect(
  world: BannerWorld,
  layerRect: Rect,
  imgEl: HTMLImageElement | null,
  kbScale = 1.03,
): Rect {
  if (!layerRect.width || !world.dishBox) return { left: 0, top: 0, width: 0, height: 0 };
  const natW = world.bannerNat[0];
  const natH = world.bannerNat[1];
  const s = Math.max(layerRect.width / natW, layerRect.height / natH) * kbScale;
  const cw = natW * s;
  const ch = natH * s;
  let opx = 0.5;
  let opy = 0.5;
  if (imgEl) {
    const op = window.getComputedStyle(imgEl).objectPosition || '';
    const parts = op.split(' ');
    if (parts.length >= 2) {
      const px = parseFloat(parts[0]);
      const py = parseFloat(parts[1]);
      if (!Number.isNaN(px)) opx = px / 100;
      if (!Number.isNaN(py)) opy = py / 100;
    }
  }
  const ox = layerRect.left + (layerRect.width - cw) * opx;
  const oy = layerRect.top + (layerRect.height - ch) * opy;
  const b = world.dishBox;
  return {
    left: ox + b[0] * cw,
    top: oy + b[1] * ch,
    width: (b[2] - b[0]) * cw,
    height: (b[3] - b[1]) * ch,
  };
}
