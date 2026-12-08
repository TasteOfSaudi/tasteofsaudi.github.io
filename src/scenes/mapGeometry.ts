import geo from '../data/regions-geo.json';

export type Ring = [number, number][];
export const regionShapes = geo as unknown as Record<string, Ring[]>;

function ringArea(r: Ring) {
  let s = 0;
  for (let i = 0; i < r.length; i++) {
    const [x1, y1] = r[i];
    const [x2, y2] = r[(i + 1) % r.length];
    s += x1 * y2 - x2 * y1;
  }
  return s / 2;
}

function ringCentroid(r: Ring): [number, number] {
  let cx = 0, cy = 0, a = 0;
  for (let i = 0; i < r.length; i++) {
    const [x1, y1] = r[i];
    const [x2, y2] = r[(i + 1) % r.length];
    const f = x1 * y2 - x2 * y1;
    a += f; cx += (x1 + x2) * f; cy += (y1 + y2) * f;
  }
  a /= 2;
  return [cx / (6 * a), cy / (6 * a)];
}

// Small manual nudges so Arabic labels sit inside narrow or irregular regions.
const labelNudge: Record<string, [number, number]> = {
  makkah: [0.15, -0.35],
  madinah: [0.1, 0.05],
  eastern: [0.3, 0.2],
  jazan: [0.12, 0],
  baha: [0.12, -0.02],
  asir: [0.08, 0.15],
  northern: [0, -0.1],
  riyadh: [0, 0.2],
};

export const regionCentroids: Record<string, [number, number]> = Object.fromEntries(
  Object.entries(regionShapes).map(([id, rings]) => {
    const main = rings.reduce((a, b) => (Math.abs(ringArea(b)) > Math.abs(ringArea(a)) ? b : a));
    const [x, y] = ringCentroid(main);
    const [nx, ny] = labelNudge[id] ?? [0, 0];
    return [id, [x + nx, y + ny]];
  }),
);

export const mapBounds = (() => {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const rings of Object.values(regionShapes))
    for (const r of rings)
      for (const [x, y] of r) {
        minX = Math.min(minX, x); maxX = Math.max(maxX, x);
        minY = Math.min(minY, y); maxY = Math.max(maxY, y);
      }
  return { minX, minY, maxX, maxY, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 };
})();

export function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}
