import { lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import { regions, foodSrc, landscapeSrc, type Region } from '../data/regions';
import { navigate } from '../router';
import HeritageEnvironment from '../components/HeritageEnvironment';
import FoodPresentation from '../components/FoodPresentation';
import Quiz from '../components/Quiz';

const ModelViewer = lazy(() => import('../components/ModelViewer'));
const logo = `${import.meta.env.BASE_URL}assets/brand/logo.webp`;
const arabicNum = (n: number) => n.toLocaleString('ar-SA').padStart(2, '٠');

const reveal = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.8, ease: [0.2, 0.7, 0.2, 1] as const },
};

export default function RegionPage({ region }: { region: Region }) {
  const idx = regions.findIndex((r) => r.id === region.id);
  const prev = regions[(idx - 1 + regions.length) % regions.length];
  const next = regions[(idx + 1) % regions.length];
  const go = (r: Region) => navigate(`/region/${r.id}`);

  return (
    <div className="paper min-h-svh">
      {/* preload neighbours' small landscape for snappy navigation */}
      <link rel="prefetch" href={landscapeSrc(next.id, true)} />

      {/* 1–2. Region name and immersive heritage environment */}
      <section className="relative h-svh min-h-[560px] w-full overflow-hidden" aria-labelledby="region-title">
        <HeritageEnvironment region={region} />

        <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between p-4 sm:p-6">
          <button onClick={() => navigate('/')} className="focus-ring flex items-center gap-2 rounded-full bg-ivory/85 py-1.5 pr-1.5 pl-4 text-sm font-medium text-brown shadow-sm backdrop-blur hover:bg-ivory">
            <img src={logo} alt="" className="h-8 w-8 rounded-full object-cover" />
            <span>العودة إلى الخريطة</span>
          </button>
          <span className="rounded-full bg-brown/40 px-3 py-1 text-xs text-ivory backdrop-blur">{arabicNum(idx + 1)} / ١٣</span>
        </header>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-6 pb-14 sm:p-12 sm:pb-16">
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.8 }} className="text-sm font-medium text-gold sm:text-base">
            {region.environment}
          </motion.p>
          <motion.h1
            id="region-title"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.9 }}
            className="mt-1 text-5xl font-bold text-ivory [text-shadow:0_2px_24px_rgba(0,0,0,.35)] sm:text-7xl"
          >
            {region.name}
          </motion.h1>
          {region.sacred && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }} className="mt-3 max-w-md text-sm leading-7 text-ivory/85">
              احتراماً لقدسية المكان، تُعرض التجربة الغذائية في قسم مستقل أدناه.
            </motion.p>
          )}
        </div>
        <a href="#intro" className="focus-ring absolute bottom-4 left-1/2 z-10 -translate-x-1/2 text-ivory/80" aria-label="انتقل إلى المحتوى">
          <span className="block motion-safe:animate-bounce">⌄</span>
        </a>
      </section>

      {/* 3. Cultural introduction */}
      <section id="intro" className="mx-auto max-w-3xl px-6 py-20 text-center sm:py-28">
        <motion.div {...reveal}>
          <div className="ornament mx-auto w-28" />
          <p className="mt-8 text-xl leading-[2.2] text-brown/90 sm:text-2xl sm:leading-[2.1]">{region.intro}</p>
        </motion.div>
      </section>

      {/* 4. Traditional dish */}
      <section className="relative overflow-hidden bg-sand/60 py-20 sm:py-28" aria-labelledby="dish-title">
        <div className="pointer-events-none absolute -top-40 -left-40 h-96 w-96 rounded-full opacity-25 blur-3xl" style={{ background: region.accent }} />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-2">
          <motion.div {...reveal}>
            <p className="text-sm font-semibold text-terra">الطبق التراثي</p>
            <h2 id="dish-title" className="mt-2 text-4xl font-bold text-green sm:text-6xl">{region.dish.name}</h2>
            <p className="mt-6 text-lg leading-9 text-brown/85">{region.dish.description}</p>
            <div className="mt-8 border-r-4 pr-5" style={{ borderColor: region.accent }}>
              <p className="text-sm font-semibold text-brown/60">المكانة الثقافية</p>
              <p className="mt-2 leading-8">{region.dish.significance}</p>
            </div>
          </motion.div>
          <motion.div {...reveal} transition={{ ...reveal.transition, delay: 0.15 }}>
            {region.dish.model ? (
              <Suspense fallback={<img src={foodSrc(region.id)} alt={region.dish.name} className="rounded-[2rem]" />}>
                <ModelViewer url={region.dish.model} label={region.dish.name} />
                <p className="mt-3 text-center text-xs text-brown/55">نموذج ثلاثي الأبعاد حقيقي — اسحب للتدوير واستخدم العجلة أو إصبعين للتكبير</p>
              </Suspense>
            ) : (
              <FoodPresentation region={region} />
            )}
          </motion.div>
        </div>
      </section>

      {/* 5–6. Ingredients and preparation */}
      <section className="mx-auto grid max-w-6xl gap-10 px-6 py-20 sm:py-28 md:grid-cols-[1fr_1.5fr]">
        <motion.div {...reveal}>
          <h2 className="text-2xl font-bold text-green">المكوّنات</h2>
          <ul className="mt-6 grid gap-3">
            {region.dish.ingredients.map((ing) => (
              <li key={ing} className="flex items-center gap-3 border-b border-gold/30 pb-3">
                <span className="h-2 w-2 rotate-45" style={{ background: region.accent }} />
                {ing}
              </li>
            ))}
          </ul>
        </motion.div>
        <motion.div {...reveal} transition={{ ...reveal.transition, delay: 0.1 }}>
          <h2 className="text-2xl font-bold text-green">طريقة التحضير باختصار</h2>
          <ol className="mt-6 grid gap-5">
            {region.dish.steps.map((s, i) => (
              <li key={i} className="flex gap-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-green text-ivory">{(i + 1).toLocaleString('ar-SA')}</span>
                <p className="pt-1.5 leading-8">{s}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-xs text-brown/55">تختلف طرق الإعداد والمقادير من بيت لآخر، وهذا الطبق لا يقتصر على هذه المنطقة.</p>
        </motion.div>
      </section>

      {/* 7. Cultural challenge */}
      <section className="mx-auto max-w-3xl px-6 pb-20 sm:pb-28">
        <motion.div {...reveal}>
          <Quiz key={region.id} region={region} onContinue={() => go(next)} />
        </motion.div>
      </section>

      {/* 8–9. Navigation */}
      <nav aria-label="التنقل بين المناطق" className="border-t border-gold/40 bg-ivory">
        <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-6 sm:px-6">
          <button onClick={() => go(prev)} className="focus-ring group flex items-center gap-3 justify-self-start rounded-2xl p-2 text-right hover:bg-sand">
            <span aria-hidden className="text-xl transition group-hover:translate-x-1">→</span>
            <img src={landscapeSrc(prev.id, true)} alt="" loading="lazy" className="hidden h-12 w-16 rounded-lg object-cover sm:block" />
            <span><span className="block text-xs text-brown/60">السابقة</span><span className="font-semibold">{prev.name}</span></span>
          </button>
          <button onClick={() => navigate('/')} className="focus-ring rounded-full bg-green px-5 py-2.5 text-sm font-semibold text-ivory hover:bg-[#1d3d2c]">
            الخريطة
          </button>
          <button onClick={() => go(next)} className="focus-ring group flex items-center gap-3 justify-self-end rounded-2xl p-2 text-left hover:bg-sand">
            <span><span className="block text-xs text-brown/60">التالية</span><span className="font-semibold">{next.name}</span></span>
            <img src={landscapeSrc(next.id, true)} alt="" loading="lazy" className="hidden h-12 w-16 rounded-lg object-cover sm:block" />
            <span aria-hidden className="text-xl transition group-hover:-translate-x-1">←</span>
          </button>
        </div>
        <p className="pb-6 text-center text-[11px] text-brown/50">مذاق المملكة — معرض ثقافي تفاعلي</p>
      </nav>
    </div>
  );
}
