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

/**
 * The largest box with the photograph's aspect that fits INSIDE the rect,
 * centred. Used for the return flight's banner endpoint: the banner dish
 * is a wide flat plate, and expanding a portrait photo to cover it (see
 * aspectBox) grows the clone past the dish — on a phone the SALMON plate
 * becomes a 390x520 photo, bigger than the detail frame it flew from, so
 * the return reads as the photo growing instead of coming home. Fitting
 * inside keeps the return at or below the detail size: it shrinks or
 * glides, never grows. The thumbnail endpoint keeps aspectBox — it is
 * already small, so expanding to cover it is the tidy landing.
 */
export function aspectBoxFit(
  rect: Rect,
  img: { naturalWidth: number; naturalHeight: number } | null,
): Rect {
  if (!img || !img.naturalWidth || !img.naturalHeight) return rect;
  const a = img.naturalWidth / img.naturalHeight;
  let w = rect.width;
  let h = w / a;
  if (h > rect.height) {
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
  const rect = {
    left: ox + b[0] * cw,
    top: oy + b[1] * ch,
    width: (b[2] - b[0]) * cw,
    height: (b[3] - b[1]) * ch,
  };
  // Clamp to the visible layer. On a portrait phone the cover crop can
  // push part of the dish off-screen (the dish sits at the banner's
  // right edge), and the flight — and the tap zone — must track only
  // the dish the user actually sees. Without this, aspectBox expands
  // the off-screen part into a huge square clone that starts hanging
  // off the screen edge, so the photo pops in big instead of flying
  // from the dish. On desktop the dish is fully in frame, so this is
  // a no-op there. (Sushi-only addition; BAGVERSE's tall bag + portrait
  // photo never hits this.)
  const x0 = Math.max(rect.left, layerRect.left);
  const y0 = Math.max(rect.top, layerRect.top);
  const x1 = Math.min(rect.left + rect.width, layerRect.left + layerRect.width);
  const y1 = Math.min(rect.top + rect.height, layerRect.top + layerRect.height);
  return { left: x0, top: y0, width: Math.max(0, x1 - x0), height: Math.max(0, y1 - y0) };
}
