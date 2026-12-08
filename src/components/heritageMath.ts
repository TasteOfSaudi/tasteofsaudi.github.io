/** Shared maths for the 2.5D heritage environment, used by both the shader uniforms and the DOM hotspots. */

export interface ViewState {
  px: number; // smoothed pointer, -1..1
  py: number;
  zoom: number;
  time: number;
}

export const DEPTH_AMOUNT = 0.018;

/** Pseudo depth from screen-space y (0 bottom, 1 top): lower parts of a landscape photo are nearer. */
export function depthAt(sy: number) {
  const t = Math.min(1, Math.max(0, (0.95 - sy) / 0.9));
  return t * t * (3 - 2 * t);
}

/** Vertical centre of the visible crop in image UV space. */
export function coverParams(screenAspect: number, imageAspect: number, focusY: number) {
  if (screenAspect > imageAspect) {
    const h = imageAspect / screenAspect; // visible fraction of image height
    const c = Math.min(1 - h / 2, Math.max(h / 2, 1 - focusY / 100));
    return { fillWidth: true, span: h, center: c };
  }
  const w = screenAspect / imageAspect;
  return { fillWidth: false, span: w, center: 0.5 };
}

/** Image point (percent from left/top) -> screen point (0..1 from left/top). */
export function imageToScreen(xPct: number, yPct: number, screenAspect: number, imageAspect: number, focusY: number, v: ViewState, depthScale: number) {
  const p = coverParams(screenAspect, imageAspect, focusY);
  const ix = xPct / 100, iy = 1 - yPct / 100;
  let sx: number, sy: number;
  if (p.fillWidth) { sx = ix; sy = (iy - p.center) / p.span + 0.5; }
  else { sx = (ix - 0.5) / p.span + 0.5; sy = iy; }
  sx = (sx - 0.5) * v.zoom + 0.5;
  sy = (sy - 0.5) * v.zoom + 0.5;
  const d = depthAt(sy) * DEPTH_AMOUNT * depthScale;
  sx += v.px * d;
  sy += v.py * d;
  return { x: sx, y: 1 - sy };
}
