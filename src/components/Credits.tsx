import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';

export default function Credits({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 grid place-items-center bg-brown/40 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="credits-title"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 10, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="paper max-h-[85svh] w-full max-w-xl overflow-y-auto rounded-3xl p-6 text-sm leading-7 shadow-2xl sm:p-8"
          >
            <h2 id="credits-title" className="text-2xl font-bold text-green">المصادر والإسناد</h2>
            <div className="ornament my-4 w-32" />
            <h3 className="mt-4 font-semibold text-terra">بيانات الخريطة</h3>
            <p>
              الحدود الإدارية للمناطق الثلاث عشرة مأخوذة من مشروع{' '}
              <a className="underline decoration-gold underline-offset-4" href="https://www.geoboundaries.org/" target="_blank" rel="noreferrer">geoBoundaries</a>{' '}
              (SAU ADM1)، والمستمدة من بيانات{' '}
              <a className="underline decoration-gold underline-offset-4" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© مساهمي OpenStreetMap</a>{' '}
              بموجب رخصة قاعدة البيانات المفتوحة ODbL 1.0، مع تبسيط هندسي للعرض.
            </p>
            <h3 className="mt-4 font-semibold text-terra">الصور</h3>
            <p>صور البيئات التراثية والأطباق وشعار المشروع زوّدنا بها فريق المشروع لأغراض هذا المعرض الثقافي غير الربحي، وتعود حقوقها إلى أصحابها.</p>
            <h3 className="mt-4 font-semibold text-terra">المحتوى الثقافي</h3>
            <p>
              اعتمدت المعلومات عن الأطباق على مصادر عامة منها موسوعة «سعوديبيديا» وتغطيات صحفية لمبادرة الأطباق المناطقية لهيئة فنون الطهي. الأطباق المعروضة لا تقتصر على مناطقها، وقد تختلف طرق إعدادها من بيت لآخر.
            </p>
            <h3 className="mt-4 font-semibold text-terra">العروض البصرية</h3>
            <p>عروض الأطباق والبيئات في هذا المعرض عروض ثنائية ونصف الأبعاد مبنية على صور فوتوغرافية، وليست نماذج ثلاثية الأبعاد كاملة.</p>
            <button onClick={onClose} className="focus-ring mt-6 rounded-full bg-green px-6 py-2.5 text-ivory">إغلاق</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
