import { lazy, Suspense, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { regions, foodSrc } from '../data/regions';
import { navigate } from '../router';
import { hasWebGL } from './mapGeometry';
import FlatMap from './FlatMap';
import Credits from '../components/Credits';

const SaudiMap = lazy(() => import('./SaudiMap'));
const logo = `${import.meta.env.BASE_URL}assets/brand/logo.webp`;

export default function Home() {
  const reduced = !!useReducedMotion();
  const webgl = useMemo(hasWebGL, []);
  const [started, setStarted] = useState(() => sessionStorage.getItem('tos-started') === '1');
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [credits, setCredits] = useState(false);
  const current = regions.find((r) => r.id === selected);
  const preview = regions.find((r) => r.id === hovered);

  const start = () => {
    setStarted(true);
    sessionStorage.setItem('tos-started', '1');
  };
  const select = (id: string) => {
    if (!started) start();
    setSelected((s) => (s === id ? s : id));
  };
  const enter = (id: string) => navigate(`/region/${id}`);

  return (
    <main className="relative h-svh w-full overflow-hidden bg-ivory">
      {/* Map */}
      <div className="absolute inset-0" dir="ltr">
        {webgl ? (
          <Suspense fallback={<div className="grid h-full place-items-center text-sm text-brown/60">جارٍ تحميل الخريطة…</div>}>
            <SaudiMap hovered={hovered} selected={selected} onHover={setHovered} onSelect={select} onEnter={enter} started={started} reducedMotion={reduced} />
          </Suspense>
        ) : (
          <div className="mx-auto h-full max-w-4xl p-10 pt-40">
            <FlatMap hovered={hovered} selected={selected} onHover={setHovered} onSelect={select} />
          </div>
        )}
      </div>

      {/* soft vignette so overlay text stays legible */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(246,241,230,.85)_100%)]" />

      {/* Top bar */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between p-4 sm:p-6">
        <div className="pointer-events-auto flex items-center gap-3">
          <img src={logo} alt="شعار مذاق المملكة" className="h-12 w-12 rounded-full object-cover shadow-sm ring-1 ring-gold/40 sm:h-14 sm:w-14" />
          <div className="leading-tight">
            <p className="text-lg font-bold text-green sm:text-xl">مذاق المملكة</p>
            <p className="text-[11px] tracking-wider text-brown/60">TASTE OF SAUDI ARABIA</p>
          </div>
        </div>
        <button onClick={() => setCredits(true)} className="focus-ring pointer-events-auto rounded-full border border-gold/50 bg-ivory/80 px-4 py-1.5 text-xs text-brown/80 backdrop-blur hover:bg-sand">
          المصادر
        </button>
      </header>

      {/* Intro hero */}
      <AnimatePresence>
        {!started && (
          <motion.section
            key="intro"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.9, delay: 0.2, ease: [0.2, 0.7, 0.2, 1] } }}
            exit={{ opacity: 0, y: -20, transition: { duration: 0.5 } }}
            className="pointer-events-none absolute inset-x-0 top-20 bottom-0 z-10 flex items-start justify-center px-4 wide:top-0 wide:items-center wide:justify-start wide:px-10"
          >
            <div className="pointer-events-auto max-w-lg rounded-3xl bg-ivory/80 p-6 shadow-xl shadow-brown/5 backdrop-blur-md sm:p-8">
              <p className="mb-3 text-sm font-medium text-terra">معرض تفاعلي للتراث الغذائي السعودي</p>
              <h1 className="text-3xl font-bold leading-[1.35] text-green sm:text-5xl sm:leading-[1.3]">لكل منطقة حكاية، ولكل مذاق هوية</h1>
              <p className="mt-4 text-base leading-8 text-brown/80 sm:text-lg">
                اكتشف التراث الغذائي والثقافي لمناطق المملكة العربية السعودية في رحلة تفاعلية فريدة.
              </p>
              <div className="ornament mt-6 w-40" />
              <button onClick={start} className="focus-ring group mt-6 inline-flex items-center gap-3 rounded-full bg-green px-8 py-3.5 text-lg font-semibold text-ivory shadow-lg shadow-green/20 transition hover:bg-[#1d3d2c]">
                ابدأ رحلتك
                <span aria-hidden className="transition-transform group-hover:-translate-x-1">←</span>
              </button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Explore mode */}
      <AnimatePresence>
        {started && (
          <motion.aside
            key="explore"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.6, delay: 0.3 } }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 z-10"
          >
            <p className={`absolute inset-x-0 top-24 text-center text-sm text-brown/70 wide:top-8 ${current ? "hidden wide:block" : ""}`}>
              {preview ? <span className="font-semibold text-terra">{preview.name} — {preview.dish.name}</span> : 'اختر منطقة من الخريطة أو من القائمة'}
            </p>

            {/* Accessible region selector */}
            <nav aria-label="مناطق المملكة" className="pointer-events-auto absolute inset-x-0 bottom-0 p-3 wide:inset-x-auto wide:bottom-auto wide:top-1/2 wide:right-6 wide:w-56 wide:-translate-y-1/2 wide:p-0">
              <ul className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] wide:flex-col wide:gap-1 wide:overflow-visible wide:rounded-2xl wide:bg-ivory/80 wide:p-3 wide:backdrop-blur-md">
                {regions.map((r) => (
                  <li key={r.id} className="shrink-0">
                    <button
                      onClick={() => select(r.id)}
                      onMouseEnter={() => setHovered(r.id)}
                      onMouseLeave={() => setHovered(null)}
                      aria-pressed={selected === r.id}
                      className={`focus-ring w-full rounded-full px-4 py-2 text-sm whitespace-nowrap transition wide:rounded-xl wide:text-right ${
                        selected === r.id ? 'bg-green text-ivory' : 'bg-ivory/90 text-brown hover:bg-sand wide:bg-transparent'
                      }`}
                    >
                      {r.name}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Selected region card */}
            <AnimatePresence mode="wait">
              {current && (
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.45 } }}
                  exit={{ opacity: 0, y: 10, transition: { duration: 0.2 } }}
                  className="pointer-events-auto absolute inset-x-3 bottom-16 mx-auto max-w-md wide:inset-x-auto wide:bottom-8 wide:left-8 wide:w-80"
                >
                  <div className="flex items-center gap-4 rounded-2xl bg-ivory/90 p-3 shadow-xl shadow-brown/10 ring-1 ring-gold/30 backdrop-blur-md wide:flex-col wide:items-stretch wide:p-4">
                    <img src={foodSrc(current.id, true)} alt={current.dish.name} className="h-20 w-20 shrink-0 rounded-xl object-cover wide:h-36 wide:w-full" />
                    <div className="min-w-0 flex-1">
                      <h2 className="text-xl font-bold text-green">{current.name}</h2>
                      <p className="truncate text-sm text-brown/70">{current.environment}</p>
                      <p className="mt-1 text-sm">الطبق: <span className="font-semibold text-terra">{current.dish.name}</span></p>
                      <button onClick={() => enter(current.id)} className="focus-ring mt-2 w-full rounded-full bg-terra px-4 py-2 text-sm font-semibold text-ivory transition hover:bg-[#8d4f36] wide:mt-3 wide:py-2.5">
                        استكشف المنطقة
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.aside>
        )}
      </AnimatePresence>

      <p className="pointer-events-none absolute bottom-1 left-3 z-10 hidden text-[10px] text-brown/50 sm:block">
        الحدود الإدارية: geoBoundaries — © مساهمو OpenStreetMap (ODbL)
      </p>
      <Credits open={credits} onClose={() => setCredits(false)} />
    </main>
  );
}
