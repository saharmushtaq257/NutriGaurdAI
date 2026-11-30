import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Check, ShieldCheck } from 'lucide-react'

/** Brief brand loader shown once on first paint. */
export function AppLoader() {
  return (
    <motion.div
      className="fixed inset-0 z-[100] grid place-items-center bg-white"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="pointer-events-none absolute inset-0 dot-grid opacity-40" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-teal-100/50 blur-[90px]" />

      <div className="relative flex flex-col items-center">
        <div className="relative grid h-16 w-16 place-items-center">
          <span className="orbit absolute inset-0 rounded-full border border-dashed border-teal-300" />
          <span className="breathe absolute inset-3 rounded-full bg-teal-100" />
          <span className="relative grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-teal-700 to-teal-600 text-white shadow-lg shadow-teal-700/25">
            <img src="/logo.png" alt="" className="h-9 w-9 object-contain" />
          </span>
        </div>

        <div className="mt-5 text-[17px] font-semibold tracking-tight text-ink-900">
          NutriGuard<span className="text-teal-600"> AI</span>
        </div>
        <div className="mt-1 text-[10px] font-medium uppercase tracking-[0.2em] text-slate-400">Preparing screening</div>

        <div className="mt-5 h-1 w-44 overflow-hidden rounded-full bg-slate-100">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-teal-500 to-mint-500"
            initial={{ width: '2%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>
    </motion.div>
  )
}

const STEPS = [
  'Validating your answers',
  'Mapping to model features',
  'Running the screening model',
  'Preparing recommendations',
]

/** Full-screen, staged loading state used while the API computes a result. */
export function ScreeningLoader() {
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => setPhase((p) => Math.min(STEPS.length - 1, p + 1)), 480)
    return () => window.clearInterval(id)
  }, [])

  const progress = [18, 43, 70, 100][phase]

  return (
    <motion.div
      className="fixed inset-0 z-[90] grid place-items-center bg-white/92 px-5 backdrop-blur-xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28 }}
    >
      <motion.div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_30px_80px_-40px_rgba(11,26,34,.45)] sm:p-7"
        initial={{ y: 18, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="flex items-center gap-3">
          <span className="spin grid h-10 w-10 place-items-center rounded-xl border-2 border-teal-100 border-t-teal-600">
            <img src="/logo.png" alt="" className="h-7 w-7 object-contain" />
          </span>
          <div>
            <div className="text-[15px] font-semibold text-ink-900">Screening your answers</div>
            <div className="mt-0.5 text-[11px] text-slate-400">This takes just a moment</div>
          </div>
        </div>

        <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-teal-500 to-mint-500"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>

        <div className="mt-5 space-y-2.5">
          {STEPS.map((step, i) => {
            const done = i < phase
            const active = i === phase
            return (
              <motion.div
                key={step}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: done || active ? 1 : 0.4, x: 0 }}
                transition={{ delay: i * 0.07 }}
                className="flex items-center gap-2.5"
              >
                <span
                  className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-bold transition-colors ${
                    done ? 'bg-mint-500 text-white' : active ? 'bg-teal-100 text-teal-700' : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {done ? <Check size={11} strokeWidth={3} /> : i + 1}
                </span>
                <span className={`text-[12.5px] ${active ? 'font-semibold text-ink-900' : done ? 'text-slate-600' : 'text-slate-400'}`}>{step}</span>
              </motion.div>
            )
          })}
        </div>

        <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-[10.5px] text-slate-400">
          <ShieldCheck size={13} className="text-teal-600" />
          Screening estimate only — never a medical diagnosis.
        </div>
      </motion.div>
    </motion.div>
  )
}

/** Tiny three-dot progress indicator for inline use. */
export function Dots() {
  return (
    <span className="inline-flex items-center gap-1">
      {[0, 1, 2].map((i) => <span key={i} className="dot-bounce h-1.5 w-1.5 rounded-full bg-current" />)}
    </span>
  )
}

export default AppLoader
