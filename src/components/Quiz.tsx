import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Region } from '../data/regions';

const letters = ['أ', 'ب', 'ج'];

function Burst({ color }: { color: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden>
      {Array.from({ length: 14 }).map((_, i) => {
        const a = (i / 14) * Math.PI * 2;
        return (
          <motion.span
            key={i}
            className="absolute top-1/2 left-1/2 h-2 w-2 rotate-45"
            style={{ background: i % 2 ? color : '#C4A477' }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: Math.cos(a) * 140, y: Math.sin(a) * 90, opacity: 0, scale: 0.3 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
          />
        );
      })}
    </div>
  );
}

export default function Quiz({ region, onContinue }: { region: Region; onContinue: () => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const q = region.quiz;
  const done = picked !== null;
  const correct = picked === q.answer;

  return (
    <div className="relative rounded-[2rem] bg-ivory p-6 shadow-[0_20px_50px_-30px_rgba(57,46,38,.5)] ring-1 ring-gold/40 sm:p-10">
      <p className="text-sm font-semibold text-terra">التحدي الثقافي</p>
      <h3 className="mt-2 text-xl font-bold leading-9 text-green sm:text-2xl">{q.question}</h3>
      <ul className="mt-6 grid gap-3" role="radiogroup" aria-label="الإجابات">
        {q.options.map((opt, i) => {
          const isAnswer = i === q.answer;
          const state = !done ? 'idle' : isAnswer ? 'right' : i === picked ? 'wrong' : 'dim';
          return (
            <li key={i}>
              <motion.button
                role="radio"
                aria-checked={picked === i}
                disabled={done}
                onClick={() => setPicked(i)}
                animate={state === 'wrong' ? { x: [0, -8, 8, -5, 5, 0] } : state === 'right' ? { scale: [1, 1.03, 1] } : {}}
                transition={{ duration: 0.45 }}
                className={`focus-ring flex w-full items-center gap-4 rounded-2xl border px-5 py-4 text-right text-base transition ${
                  state === 'idle' ? 'border-gold/50 bg-white/60 hover:border-green hover:bg-white' :
                  state === 'right' ? 'border-green bg-green text-ivory' :
                  state === 'wrong' ? 'border-terra bg-terra/10 text-terra' : 'border-gold/30 opacity-50'
                }`}
              >
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${state === 'right' ? 'bg-ivory text-green' : 'bg-sand text-brown'}`}>
                  {state === 'right' ? '✓' : state === 'wrong' ? '✕' : letters[i]}
                </span>
                {opt}
              </motion.button>
            </li>
          );
        })}
      </ul>

      <div aria-live="polite">
        <AnimatePresence>
          {done && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="relative mt-6 rounded-2xl bg-sand/70 p-5">
              {correct && <Burst color={region.accent} />}
              <p className={`text-lg font-bold ${correct ? 'text-green' : 'text-terra'}`}>{correct ? 'أحسنت! إجابة صحيحة' : 'إجابة غير صحيحة'}</p>
              <p className="mt-2 leading-8 text-brown/85">{q.explanation}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button onClick={onContinue} className="focus-ring rounded-full bg-green px-6 py-2.5 font-semibold text-ivory hover:bg-[#1d3d2c]">تابع الاستكشاف</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
