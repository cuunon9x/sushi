// Asset resolution + preloading.
// Images live as files under public/assets/ (never as data URIs in code).
// asset() prefixes import.meta.env.BASE_URL so everything works under the
// GitHub Pages project path /sushi/.

export function asset(file: string): string {
  return `${import.meta.env.BASE_URL}assets/${file}`;
}

/**
 * Load AND decode an image off-screen; resolves with the img element itself
 * (which the FLIP flight then reuses as its clone, so the clone's first
 * painted frame is the complete picture). A generous timeout keeps a slow
 * network from ever wedging the scene — it just falls back to flying
 * whatever arrived.
 */
export function preloadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve) => {
    const im = new Image();
    let done = false;
    const fin = () => {
      if (done) return;
      done = true;
      resolve(im);
    };
    im.onload = () => {
      if (im.decode) im.decode().then(fin, fin);
      else fin();
    };
    im.onerror = fin;
    im.src = src;
    setTimeout(fin, 1200);
  });
}
