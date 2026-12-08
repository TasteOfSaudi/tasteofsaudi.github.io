import { lazy, Suspense, useEffect } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { usePath } from './router';
import { regionById } from './data/regions';
import Home from './scenes/Home';
import Loader from './components/Loader';
import NotFound from './scenes/NotFound';

const RegionPage = lazy(() => import('./regions/RegionPage'));

export default function App() {
  const path = usePath();
  const match = path.match(/^\/region\/([a-z]+)\/?$/);
  const region = match ? regionById(match[1]) : undefined;
  const isHome = path === '/' || path === '/index.html';

  useEffect(() => {
    document.title = region ? `${region.name} — مذاق المملكة` : 'مذاق المملكة | Taste of Saudi Arabia';
  }, [region]);

  const key = isHome ? 'home' : region ? region.id : 'nf';
  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        <motion.div
          key={key}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.6, ease: 'easeOut' } }}
          exit={{ opacity: 0, transition: { duration: 0.35 } }}
        >
          {isHome ? (
            <Home />
          ) : region ? (
            <Suspense fallback={<Loader label="جارٍ تحضير المنطقة" />}>
              <RegionPage region={region} />
            </Suspense>
          ) : (
            <NotFound />
          )}
        </motion.div>
      </AnimatePresence>
    </MotionConfig>
  );
}
