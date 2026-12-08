// Builds a lightweight, projected outline file for the 3D map from
// geoBoundaries SAU ADM1 (OpenStreetMap contributors, ODbL 1.0).
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const geo = JSON.parse(fs.readFileSync(path.join(root, 'data-src/geoBoundaries-SAU-ADM1_simplified.geojson'), 'utf8'));
const ids = {
  "'Asir Region": 'asir', 'Riyadh Region': 'riyadh', 'Makkah Region': 'makkah', 'Al Madinah Region': 'madinah',
  'Eastern Region': 'eastern', 'Al-Qassim Region': 'qassim', 'Hayel Region': 'hail', 'Tabuk Region': 'tabuk',
  'Al Jawf Region': 'jouf', 'Northern Borders Region': 'northern', 'Jazan Region': 'jazan', 'Najran Region': 'najran',
  'Al Bahah Region': 'baha',
};
const LON0 = 45, LAT0 = 24, K = Math.cos((LAT0 * Math.PI) / 180), S = 0.55;
const proj = ([lon, lat]) => [+((lon - LON0) * K * S).toFixed(4), +((lat - LAT0) * S).toFixed(4)];

function dp(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let max = 0, idx = -1;
    const [ax, ay] = pts[a], [bx, by] = pts[b];
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1e-12;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + bx * ay - by * ax) / len;
      if (d > max) { max = d; idx = i; }
    }
    if (max > tol) { keep[idx] = 1; stack.push([a, idx], [idx, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
const area = (r) => { let s = 0; for (let i = 0; i < r.length; i++) { const [x1, y1] = r[i], [x2, y2] = r[(i + 1) % r.length]; s += x1 * y2 - x2 * y1; } return s / 2; };

const out = {};
for (const f of geo.features) {
  const id = ids[f.properties.shapeName];
  if (!id) throw new Error('unknown region ' + f.properties.shapeName);
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  const shapes = [];
  for (const poly of polys) {
    const outer = poly[0];
    const a = Math.abs(area(outer));
    if (a < 0.012) continue; // drop tiny islets
    let ring = dp(outer.slice(0, -1), 0.012).map(proj);
    if (area(ring) < 0) ring.reverse(); // counter-clockwise for THREE.Shape
    shapes.push(ring);
  }
  out[id] = shapes;
  console.log(id, shapes.length, shapes.reduce((n, s) => n + s.length, 0));
}
fs.writeFileSync(path.join(root, 'src/data/regions-geo.json'), JSON.stringify(out));
console.log('bytes', fs.statSync(path.join(root, 'src/data/regions-geo.json')).size);
