import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, BarChart3, CheckCircle2, Clock, ShieldCheck, Sparkles } from 'lucide-react'

const factors = [
  { name: 'Limited dietary diversity', note: '4 of 10 food groups', sev: 'high' },
  { name: 'Food affordability pressure', note: 'Sometimes unable to afford balanced meals', sev: 'medium' },
  { name: 'Low fruit & vegetable intake', note: 'A few times a week', sev: 'medium' },
]

const sev = {
  high: 'bg-rose-50 text-rose-700 border-rose-100',
  medium: 'bg-amber-50 text-amber-700 border-amber-100',
}

export default function Hero({ onStart, ready = true }) {
  const C = 2 * Math.PI * 42
  const reduce = useReducedMotion()
  // the first-paint loader needs ~0.5s to fade out after `ready` flips
  const offset = reduce ? 0 : 0.35
  const ease = [0.25, 0.1, 0.25, 1]

  // Hold the entrance until the loader has cleared, so it is actually visible.
  const fade = (delay = 0) => ({
    initial: { opacity: 0, x: reduce ? 0 : -56 },
    animate: ready ? { opacity: 1, x: 0 } : { opacity: 0, x: reduce ? 0 : -56 },
    transition: { duration: 1.1, delay: ready ? delay + offset : 0, ease },
  })
  const fadeRight = (delay = 0) => ({
    initial: { opacity: 0, x: reduce ? 0 : 90 },
    animate: ready ? { opacity: 1, x: 0 } : { opacity: 0, x: reduce ? 0 : 90 },
    transition: { duration: 1.2, delay: ready ? delay + offset : 0, ease },
  })

  return (
    <section className="page-wash relative overflow-hidden pt-[70px]">
      <div className="dot-grid absolute inset-0 opacity-60" />
      <div className="absolute -right-24 top-10 h-72 w-72 rounded-full bg-teal-200/30 blur-[90px]" />
      <div className="absolute -left-24 top-40 h-64 w-64 rounded-full bg-mint-200/30 blur-[90px]" />
      <div className="absolute right-[12%] top-[18%] h-52 w-52 rounded-full bg-sky-100/40 blur-[80px]" />
      <div className="absolute left-[38%] bottom-[8%] h-48 w-48 rounded-full bg-teal-100/50 blur-[80px]" />

      {/* quiet concentric rings behind the product preview */}
      <div className="hero-ring float-soft right-[6%] top-[14%] h-[420px] w-[420px] opacity-70" />
      <div className="hero-ring float-slower right-[10%] top-[18%] h-[320px] w-[320px] opacity-60" />
      <div className="hero-ring right-[14%] top-[22%] h-[220px] w-[220px] opacity-50" />

      <div className="shell relative grid items-center gap-12 py-16 lg:grid-cols-[1.02fr_0.98fr] lg:py-24">
        <div>
          <motion.div {...fade(0)} className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white px-3.5 py-1.5 text-[12px] font-medium text-teal-800 shadow-sm">
            <Sparkles size={13} className="text-teal-600" />
            AI nutrition-risk screening
            <span className="ml-1 rounded-full bg-mint-100 px-2 py-0.5 text-[10px] font-semibold text-mint-600">v2.0</span>
          </motion.div>

          <motion.h1 {...fade(0.06)} className="mt-6 text-[2.2rem] font-semibold leading-[1.08] tracking-[-0.03em] text-ink-900 sm:text-[3rem] lg:text-[3.5rem]">
            Spot the nutrition gaps<br className="hidden sm:block" /> that don&apos;t show.
          </motion.h1>

          <motion.p {...fade(0.12)} className="mt-5 max-w-xl text-[16px] leading-relaxed text-slate-600">
            NutriGuard screens for <strong className="font-semibold text-ink-900">low dietary diversity</strong> and{' '}
            <strong className="font-semibold text-ink-900">food-affordability risk</strong> in people who may look healthy.
            A short questionnaire, a trained model, and transparent results.
          </motion.p>

          <motion.div {...fade(0.18)} className="mt-8 flex flex-wrap items-center gap-3">
            <button onClick={onStart} className="btn-sweep group inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3.5 text-[14px] font-semibold text-white shadow-lg shadow-teal-700/25 transition hover:bg-teal-800">
              Start free screening
              <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" />
            </button>
            <a href="#method" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-[14px] font-medium text-ink-800 transition hover:border-slate-300">
              See how it works
            </a>
          </motion.div>

          <motion.div {...fade(0.24)} className="mt-7 flex flex-wrap gap-x-6 gap-y-2.5 text-[12.5px] text-slate-500">
            <span className="inline-flex items-center gap-1.5"><ShieldCheck size={15} className="text-teal-600" /> Screening, not diagnosis</span>
            <span className="inline-flex items-center gap-1.5"><Clock size={15} className="text-teal-600" /> ~3 minutes</span>
            <span className="inline-flex items-center gap-1.5"><BarChart3 size={15} className="text-teal-600" /> Explainable results</span>
          </motion.div>

          <motion.div {...fade(0.3)} className="mt-10 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['5,265', 'NHANES records'],
              ['8', 'label groups'],
              ['0.75', 'model recall'],
              ['3', 'risk bands'],
            ].map(([v, l]) => (
              <div key={l} className="rounded-xl border border-slate-200/80 bg-white/70 px-3.5 py-3 backdrop-blur">
                <div className="tabnum text-[17px] font-semibold text-ink-900">{v}</div>
                <div className="mt-0.5 text-[10.5px] leading-tight text-slate-500">{l}</div>
              </div>
            ))}
          </motion.div>

          <motion.div {...fade(0.36)} className="mt-8 hidden items-center gap-3 lg:flex">
            <span className="relative block h-9 w-[2px] overflow-hidden rounded-full bg-slate-200">
              <span className="scroll-line absolute inset-x-0 top-0 h-4 rounded-full bg-teal-500" />
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">Scroll to explore</span>
          </motion.div>
        </div>

        {/* product preview */}
        <motion.div
          {...fadeRight(0.1)}
          className="relative mx-auto w-full max-w-[480px]"
        >
          <div className="float-soft absolute -left-5 top-12 z-10 hidden rounded-xl border border-teal-100 bg-white/85 px-3 py-2 shadow-lg shadow-teal-900/5 backdrop-blur-md sm:block">
            <div className="text-[8px] font-semibold uppercase tracking-[0.14em] text-teal-600">Dataset</div>
            <div className="mt-0.5 text-[11px] font-semibold text-ink-900">NHANES 2005–06</div>
          </div>
          <div className="float-slower absolute -right-4 bottom-16 z-10 hidden rounded-xl border border-teal-100 bg-white/85 px-3 py-2 shadow-lg shadow-teal-900/5 backdrop-blur-md sm:block">
            <div className="text-[8px] font-semibold uppercase tracking-[0.14em] text-teal-600">Coverage</div>
            <div className="mt-0.5 text-[11px] font-semibold text-ink-900">8 food groups</div>
          </div>

          <div className="card relative overflow-hidden p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">Screening result</div>
                <div className="mt-0.5 text-[17px] font-semibold text-ink-900">Moderate dietary risk</div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-700">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> MODERATE
              </span>
            </div>

            <div className="mt-5 grid grid-cols-[120px_1fr] items-center gap-4">
              <div className="relative h-[120px] w-[120px]">
                <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="#eef4f7" strokeWidth="9" />
                  <circle cx="50" cy="50" r="42" fill="none" stroke="#f59e0b" strokeWidth="9" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * 0.52} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="tabnum text-[24px] font-bold text-ink-900">48</div>
                  <div className="text-[9px] text-slate-400">risk index</div>
                </div>
              </div>

              <div className="space-y-2">
                {factors.map((f) => (
                  <div key={f.name} className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-25 px-2.5 py-2">
                    <div className="min-w-0">
                      <div className="truncate text-[10.5px] font-medium text-ink-800">{f.name}</div>
                      <div className="truncate text-[9px] text-slate-400">{f.note}</div>
                    </div>
                    <span className={`shrink-0 rounded border px-1.5 py-0.5 text-[8px] font-semibold uppercase ${sev[f.sev]}`}>{f.sev}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              {[['Budget protein', 'Add legumes 3–4×/week'], ['Diversity', 'One fruit or veg daily']].map(([t, d]) => (
                <div key={t} className="rounded-lg border border-teal-100 bg-teal-50/60 px-2.5 py-2">
                  <div className="text-[8px] font-semibold uppercase tracking-wide text-teal-700">{t}</div>
                  <div className="mt-0.5 text-[10px] leading-snug text-ink-700">{d}</div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-lg bg-ink-900 px-3 py-2">
              <ShieldCheck size={12} className="text-amber-400" />
              <span className="text-[9px] text-slate-300">Screening estimate only · not a medical diagnosis</span>
            </div>
          </div>

          {/* floating metric card */}
          <div className="float-slow absolute -right-3 -top-6 hidden w-[168px] rounded-xl border border-slate-200 bg-white p-3 shadow-lg shadow-slate-200/60 sm:block">
            <div className="text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-400">Model · test set</div>
            <div className="mt-2 space-y-1.5">
              {[['Recall', '0.75'], ['F1', '0.56'], ['ROC-AUC', '0.78']].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between text-[10.5px]">
                  <span className="text-slate-500">{k}</span>
                  <span className="tabnum font-semibold text-ink-900">{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 hidden items-center justify-end gap-2.5 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm sm:flex">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-mint-50 text-mint-600"><CheckCircle2 size={15} /></span>
            <div>
              <div className="text-[10px] text-slate-400">Data source</div>
              <div className="text-[11.5px] font-semibold text-ink-900">NHANES 2005–06</div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
