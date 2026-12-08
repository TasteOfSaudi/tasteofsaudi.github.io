import { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import type { Region } from '../data/regions';
import { foodSrc } from '../data/regions';

/**
 * Image-based 2.5D dish presentation: perspective tilt, floating, a contact shadow and moving light.
 * This is not a 3D model and never rotates beyond a gentle tilt.
 */
export default function FoodPresentation({ region }: { region: Region }) {
  const reduced = !!useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 140, damping: 18 }), sy = useSpring(my, { stiffness: 140, damping: 18 });
  const rotY = useTransform(sx, [-1, 1], [-11, 11]);
  const rotX = useTransform(sy, [-1, 1], [9, -9]);
  const glareX = useTransform(sx, [-1, 1], ['20%', '80%']);
  const glareY = useTransform(sy, [-1, 1], ['15%', '85%']);
  const glare = useTransform([glareX, glareY], ([x, y]) => `radial-gradient(circle at ${x} ${y}, rgba(255,247,230,.38), transparent 55%)`);
  const shadowX = useTransform(sx, [-1, 1], [14, -14]);
  const [zoom, setZoom] = useState(false);

  const move = (e: React.PointerEvent) => {
    if (reduced || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const reset = () => { mx.set(0); my.set(0); };

  return (
    <div className="relative mx-auto w-full max-w-xl select-none">
      <div className="pointer-events-none absolute inset-x-10 top-6 bottom-10 rounded-full opacity-60 blur-3xl" style={{ background: `radial-gradient(circle, ${region.accent}55, transparent 70%)` }} />
      <div ref={ref} onPointerMove={move} onPointerLeave={reset} className="relative py-6 [perspective:1100px]">
        <div className={reduced ? '' : 'motion-safe:animate-[float_6s_ease-in-out_infinite]'}>
          <motion.button
            type="button"
            onClick={() => setZoom(true)}
            aria-label={`تكبير صورة ${region.dish.name}`}
            style={{ rotateX: rotX, rotateY: rotY, transformStyle: 'preserve-3d' }}
            className="focus-ring relative block w-full cursor-zoom-in overflow-hidden rounded-[2rem] shadow-[0_30px_60px_-25px_rgba(57,46,38,.55)] ring-1 ring-gold/40"
          >
            <img src={foodSrc(region.id)} alt={region.dish.name} loading="lazy" className="aspect-[4/3] w-full object-cover" />
            <motion.div className="pointer-events-none absolute inset-0 mix-blend-soft-light" style={{ background: glare }} />
            <div className="pointer-events-none absolute inset-0 rounded-[2rem] ring-8 ring-inset ring-ivory/20" />
          </motion.button>
        </div>
        <motion.div style={{ x: shadowX }} className="mx-auto mt-5 h-6 w-3/4">
          <div className="h-full w-full rounded-[50%] bg-brown/45 blur-xl motion-safe:animate-[shadowPulse_6s_ease-in-out_infinite]" />
        </motion.div>
      </div>
      <p className="mt-1 text-center text-xs text-brown/55">عرض تفاعلي ثنائي ونصف الأبعاد مبني على صورة — حرّك المؤشر أو اضغط للتكبير</p>

      <AnimatePresence>
        {zoom && (
          <motion.div
            className="fixed inset-0 z-50 grid cursor-zoom-out place-items-center bg-brown/80 p-4 backdrop-blur"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoom(false)}
            role="dialog"
            aria-label={region.dish.name}
          >
            <motion.img
              src={foodSrc(region.id)}
              alt={region.dish.name}
              initial={{ scale: 0.85 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="max-h-[85svh] max-w-full rounded-2xl object-contain shadow-2xl"
            />
            <button onClick={() => setZoom(false)} className="focus-ring absolute top-5 left-5 rounded-full bg-ivory px-4 py-2 text-sm">إغلاق</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
