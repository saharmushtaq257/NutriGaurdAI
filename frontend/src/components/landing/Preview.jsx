import { motion } from 'framer-motion'
import { AlertTriangle, ArrowUpRight, CheckCircle2, ShieldCheck } from 'lucide-react'

const factors = [
  { name: 'Low iron coverage', sev: 'high', note: 'Few iron-rich foods reported' },
  { name: 'Limited dietary diversity', sev: 'medium', note: '4 of 10 food groups eaten regularly' },
  { name: 'Low vitamin B12 coverage', sev: 'medium', note: 'No regular dairy, fish or eggs' },
]

const sevStyles = {
  high: 'bg-rose-50 text-rose-600 border-rose-100',
  medium: 'bg-amber-50 text-amber-600 border-amber-100',
  low: 'bg-emerald-50 text-emerald-600 border-emerald-100',
}

const checks = [
  'Risk band with a calibrated score',
  'Contributing factors in plain language',
  'Budget-aware, locally relevant food suggestions',
  'Model metrics and limitations one click away',
  'Persistent screening disclaimer on every result',
]

export default function Preview() {
  return (
    <section className="relative bg-slate-50/70 py-20 sm:py-24">
      <div className="shell">
        <div className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          <div>
            <p className="eyebrow">The result</p>
            <h2 className="mt-3 text-[1.9rem] font-semibold leading-[1.12] tracking-[-0.02em] text-ink-900 sm:text-[2.4rem]">
              A dashboard built for clarity.
            </h2>
            <p className="mt-4 text-[14.5px] leading-relaxed text-slate-600">
              Not a wall of numbers. A single risk band, nutrient-specific intake estimates, the factors that
              drove them, and a short list of food actions — with the model and its limitations always visible.
            </p>
            <ul className="mt-6 space-y-2.5">
              {checks.map((t) => (
                <li key={t} className="flex items-start gap-2.5 text-[13px] text-slate-600">
                  <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-mint-500" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <div className="absolute -inset-3 rounded-[2rem] bg-teal-200/25 blur-2xl" />
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_30px_80px_-40px_rgba(11,26,34,0.45)]">
              {/* browser chrome */}
              <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
                <div className="ml-3 flex-1 rounded-md border border-slate-200 bg-white px-3 py-1 font-mono text-[9.5px] text-slate-400">nutriguard.ai/result</div>
              </div>

              <div className="bg-white p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-400">Screening result</div>
                    <div className="mt-0.5 text-[15px] font-semibold text-ink-900">Moderate dietary risk</div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[9.5px] font-semibold text-amber-700">
                    <AlertTriangle size={10} /> MODERATE
                  </span>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-[0.85fr_1.65fr]">
                  <div className="flex flex-col items-center justify-center rounded-xl border border-slate-100 bg-slate-50/60 p-3">
                    <div className="relative h-24 w-24">
                      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                        <circle cx="50" cy="50" r="40" fill="none" stroke="#e8eef2" strokeWidth="8" />
                        <circle cx="50" cy="50" r="40" fill="none" stroke="#f59e0b" strokeWidth="8" strokeLinecap="round" strokeDasharray={251} strokeDashoffset={251 * 0.52} />
                      </svg>
                      <div className="absolute inset-0 grid place-items-center">
                        <div className="text-center">
                          <div className="tabnum text-xl font-bold text-ink-900">48</div>
                          <div className="text-[8px] text-slate-400">/ 100</div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 text-[9.5px] text-slate-500">Risk index</div>
                  </div>

                  <div className="rounded-xl border border-slate-100 bg-white p-3">
                    <div className="text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-400">Contributing factors</div>
                    <div className="mt-2 space-y-1.5">
                      {factors.map((f) => (
                        <div key={f.name} className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-2 py-1.5">
                          <div className="min-w-0">
                            <div className="truncate text-[10.5px] font-medium text-ink-800">{f.name}</div>
                            <div className="truncate text-[9px] text-slate-400">{f.note}</div>
                          </div>
                          <span className={`shrink-0 rounded border px-1.5 py-0.5 text-[8px] font-semibold uppercase ${sevStyles[f.sev]}`}>{f.sev}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-3 rounded-xl border border-slate-100 bg-white p-3">
                  <div className="flex items-center justify-between">
                    <div className="text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-400">Affordable next steps</div>
                    <span className="text-[9px] font-medium text-teal-600">View all</span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {[['Budget protein', 'Add legumes 3–4× / week'], ['Diversity', 'One fruit or veg daily']].map(([tag, text]) => (
                      <div key={tag} className="rounded-lg border border-teal-100 bg-teal-50/50 px-2 py-2">
                        <div className="text-[8px] font-semibold uppercase tracking-wide text-teal-700">{tag}</div>
                        <div className="mt-0.5 text-[10px] leading-snug text-ink-700">{text}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-ink-900 px-2.5 py-2">
                  <ShieldCheck size={11} className="text-amber-400" />
                  <span className="text-[8.5px] text-slate-300">Screening estimate only · not a medical diagnosis</span>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-5 -right-2 hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-lg shadow-slate-200/70 sm:flex">
              <ArrowUpRight size={13} className="text-teal-600" />
              <span className="text-[11px] text-slate-600">Every factor is traceable</span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
