import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { Region } from '../data/regions';
import { landscapeSrc } from '../data/regions';
import { hasWebGL } from '../scenes/mapGeometry';
import { imageToScreen, type ViewState } from './heritageMath';

const HeritageScene = lazy(() => import('./HeritageScene'));

function Hotspots({ region, view, aspect, box }: { region: Region; view: ViewState; aspect: number; box: React.RefObject<HTMLDivElement | null> }) {
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const el = box.current;
      if (el) {
        const w = el.clientWidth, h = el.clientHeight;
        region.hotspots.forEach((hs, i) => {
          const node = refs.current[i];
          if (!node) return;
          const p = imageToScreen(hs.x, hs.y, w / h, aspect, region.focusY ?? 50, view, 1);
          const visible = p.x > 0.04 && p.x < 0.96 && p.y > 0.1 && p.y < 0.76;
          node.style.transform = `translate(${p.x * w}px, ${p.y * h}px)`;
          node.style.opacity = visible ? '1' : '0';
          node.style.pointerEvents = visible ? 'auto' : 'none';
        });
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [region, view, aspect, box]);

  return (
    <>
      {region.hotspots.map((hs, i) => (
        <div key={i} ref={(n) => { refs.current[i] = n; }} className="absolute top-0 left-0 z-10 transition-opacity duration-500" style={{ opacity: 0 }}>
          <button
            onClick={() => setOpen(open === i ? null : i)}
            aria-expanded={open === i}
            aria-label={hs.title}
            className="focus-ring group relative -translate-x-1/2 -translate-y-1/2"
          >
            <span className="absolute inset-0 animate-ping rounded-full bg-ivory/60 motion-reduce:hidden" />
            <span className="relative grid h-9 w-9 place-items-center rounded-full border-2 border-ivory bg-terra/85 text-lg leading-none text-ivory shadow-lg backdrop-blur transition group-hover:scale-110">
              {open === i ? '×' : '+'}
            </span>
          </button>
          <AnimatePresence>
            {open === i && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                className="absolute top-6 -right-28 w-56 rounded-2xl bg-ivory/95 p-4 text-sm leading-6 shadow-xl ring-1 ring-gold/40 sm:w-64"
                role="note"
              >
                <p className="font-bold text-green">{hs.title}</p>
                <p className="mt-1 text-brown/80">{hs.text}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </>
  );
}

export default function HeritageEnvironment({ region }: { region: Region }) {
  const reduced = !!useReducedMotion();
  const webgl = useMemo(hasWebGL, []);
  const view = useMemo<ViewState>(() => ({ px: 0, py: 0, zoom: 1.06, time: 0 }), [region.id]);
  const box = useRef<HTMLDivElement>(null);
  const [aspect, setAspect] = useState<number | null>(null);
  const onAspect = useCallback((a: number) => setAspect(a), []);
  const src = landscapeSrc(region.id, typeof window !== 'undefined' && window.innerWidth < 700);

  return (
    <div ref={box} className="absolute inset-0 overflow-hidden bg-sand">
      {webgl ? (
        <Suspense fallback={<img src={landscapeSrc(region.id, true)} alt="" className="h-full w-full scale-105 object-cover blur-md" />}>
          <HeritageScene src={src} focusY={region.focusY ?? 50} atmosphere={region.atmosphere} sacred={!!region.sacred} view={view} reduced={reduced} onAspect={onAspect} />
        </Suspense>
      ) : (
        <img
          src={src}
          alt={region.environment}
          onLoad={(e) => { const i = e.currentTarget; setAspect(i.naturalWidth / i.naturalHeight); }}
          className="h-full w-full object-cover motion-safe:animate-[kenburns_30s_ease-in-out_infinite_alternate]"
          style={{ objectPosition: `50% ${region.focusY ?? 50}%`, transform: 'scale(1.06)' }}
        />
      )}
      {aspect && !region.sacred && <Hotspots region={region} view={view} aspect={aspect} box={box} />}
      <span className="sr-only">{`صورة: ${region.environment}`}</span>
    </div>
  );
}
