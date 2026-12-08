import { regions } from '../data/regions';
import { mapBounds, regionCentroids, regionShapes } from './mapGeometry';

/** 2D fallback map used when WebGL is unavailable. Same geographic data as the 3D map. */
export default function FlatMap({ hovered, selected, onHover, onSelect }: {
  hovered: string | null; selected: string | null; onHover: (id: string | null) => void; onSelect: (id: string) => void;
}) {
  const pad = 0.3;
  const { minX, minY, maxX, maxY } = mapBounds;
  const w = maxX - minX + pad * 2, h = maxY - minY + pad * 2;
  const tx = (x: number) => x - minX + pad;
  const ty = (y: number) => maxY - y + pad;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-full w-full" role="img" aria-label="خريطة مناطق المملكة">
      {regions.map((r) => {
        const on = r.id === hovered || r.id === selected;
        const d = regionShapes[r.id].map((ring) => 'M' + ring.map(([x, y]) => `${tx(x).toFixed(3)},${ty(y).toFixed(3)}`).join('L') + 'Z').join('');
        return (
          <path key={r.id} d={d} fill={on ? r.accent : '#DCC7A2'} stroke="#F6F1E6" strokeWidth={0.03}
            className="cursor-pointer transition-colors" onMouseEnter={() => onHover(r.id)} onMouseLeave={() => onHover(null)} onClick={() => onSelect(r.id)} />
        );
      })}
      {regions.map((r) => {
        const [x, y] = regionCentroids[r.id];
        return <text key={r.id} x={tx(x)} y={ty(y)} fontSize={0.22} textAnchor="middle" fill="#392E26" className="pointer-events-none font-semibold">{r.name}</text>;
      })}
    </svg>
  );
}
