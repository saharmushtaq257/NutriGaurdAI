import { Database, Filter, GitBranch, Target } from 'lucide-react'
import Reveal from './Reveal'

const flow = [
  { label: 'NHANES 2005–06 participants', value: '10,348', note: 'DEMO_D demographic file' },
  { label: 'With two dietary recalls', value: '8,429', note: 'DR1IFF_D + DR2IFF_D' },
  { label: 'Adults aged 15+', value: '5,265', note: 'Final modelling cohort' },
  { label: 'Held-out test set', value: '1,053', note: '20% stratified split' },
]

const files = [
  { name: 'DEMO_D', rows: '10,348', use: 'Age, sex, income-to-poverty ratio, household size, education' },
  { name: 'DR1IFF_D', rows: '~68k foods', use: 'First 24-hour recall' },
  { name: 'DR2IFF_D', rows: '~132k foods', use: 'Second 24-hour recall; averaged with day 1 for the label' },
  { name: 'FSQ_D', rows: '~8k', use: 'Household food-security score (0–3)' },
]

const features = ['Age', 'Sex', 'Income ratio', 'Household size', 'Education', 'Food security', 'Meals/day']

const metrics = [
  { model: 'Rule baseline', note: 'income < 1.3 or food security ≥ 2', precision: 0.319, recall: 0.367, f1: 0.341, pr: null, roc: null },
  { model: 'Logistic regression', note: 'selected · class-balanced', precision: 0.452, recall: 0.748, f1: 0.564, pr: 0.553, roc: 0.779, best: true },
  { model: 'Random forest', note: '400 trees · balanced subsample', precision: 0.433, recall: 0.716, f1: 0.539, pr: 0.539, roc: 0.764 },
]

const distribution = [
  { score: 1, n: 19 }, { score: 2, n: 131 }, { score: 3, n: 628 }, { score: 4, n: 1378 },
  { score: 5, n: 1726 }, { score: 6, n: 1130 }, { score: 7, n: 239 }, { score: 8, n: 14 },
]

const maxN = Math.max(...distribution.map((d) => d.n))

function pct(v) {
  return typeof v === 'number' ? v.toFixed(3) : '—'
}

export default function DataSection() {
  return (
    <section id="data" className="relative bg-white py-20 sm:py-24">
      <div className="shell">
        <Reveal>
          <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr] lg:items-end">
            <div>
              <p className="eyebrow">Evidence &amp; data</p>
              <h2 className="mt-3 text-[1.9rem] font-semibold leading-[1.12] tracking-[-0.02em] text-ink-900 sm:text-[2.5rem]">
                Real public data, published metrics.
              </h2>
            </div>
            <p className="max-w-md text-[14.5px] leading-relaxed text-slate-600">
              The primary result now comes from eight nutrient-specific intake models. This section documents the
              secondary overall-diversity model: its label comes from actual food records, and inputs are limited to
              signals the questionnaire can honestly collect.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-5 lg:grid-cols-[0.92fr_1.08fr]">
          {/* sample flow */}
          <Reveal>
            <div className="card h-full p-6">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                <Filter size={13} className="text-teal-600" /> Sample construction
              </div>
              <h3 className="mt-1.5 text-[17px] font-semibold text-ink-900">From survey to cohort</h3>

              <div className="mt-5 space-y-0">
                {flow.map((s, i) => (
                  <div key={s.label} className="relative flex gap-4 pb-5 last:pb-0">
                    {i < flow.length - 1 && <span className="absolute left-[7px] top-4 h-full w-px bg-slate-200" />}
                    <span className={`relative mt-1.5 h-[15px] w-[15px] shrink-0 rounded-full border-2 ${i === flow.length - 1 ? 'border-teal-600 bg-teal-600' : 'border-teal-300 bg-white'}`} />
                    <div className="flex min-w-0 flex-1 items-baseline justify-between gap-3">
                      <div>
                        <div className="text-[13px] font-medium text-ink-800">{s.label}</div>
                        <div className="mt-0.5 text-[10.5px] text-slate-400">{s.note}</div>
                      </div>
                      <div className="tabnum shrink-0 text-[15px] font-semibold text-ink-900">{s.value}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  <Target size={13} className="text-teal-600" /> Diversity-model inputs (secondary)
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {features.map((f) => (
                    <span key={f} className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[10.5px] font-medium text-slate-600">{f}</span>
                  ))}
                </div>
                <p className="mt-2.5 text-[11px] leading-relaxed text-slate-400">
                  Food records build the label only; meal timing counts eating occasions. Food groups are never model inputs, which prevents leakage.
                </p>
              </div>
            </div>
          </Reveal>

          {/* metrics table */}
          <Reveal delay={0.08}>
            <div className="card h-full overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                <div>
                  <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                    <GitBranch size={13} className="text-teal-600" /> Held-out test set
                  </div>
                  <h3 className="mt-1 text-[17px] font-semibold text-ink-900">Secondary diversity model</h3>
                </div>
                <span className="rounded-full border border-teal-100 bg-teal-50 px-2.5 py-1 text-[10px] font-semibold text-teal-700">n = 1,053</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[440px] text-left">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/60 text-[10px] uppercase tracking-[0.1em] text-slate-400">
                      <th className="px-5 py-2.5 font-semibold">Model</th>
                      <th className="px-3 py-2.5 text-right font-semibold">Precision</th>
                      <th className="px-3 py-2.5 text-right font-semibold">Recall</th>
                      <th className="px-3 py-2.5 text-right font-semibold">F1</th>
                      <th className="px-3 py-2.5 text-right font-semibold">ROC-AUC</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {metrics.map((m) => (
                      <tr key={m.model} className={m.best ? 'bg-teal-50/35' : ''}>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <span className="text-[12.5px] font-semibold text-ink-900">{m.model}</span>
                            {m.best && <span className="rounded bg-teal-600 px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-wide text-white">selected</span>}
                          </div>
                          <div className="mt-0.5 text-[10px] text-slate-400">{m.note}</div>
                        </td>
                        <td className="tabnum px-3 py-3.5 text-right text-[12px] text-slate-600">{pct(m.precision)}</td>
                        <td className="tabnum px-3 py-3.5 text-right text-[12px] font-semibold text-ink-900">{pct(m.recall)}</td>
                        <td className="tabnum px-3 py-3.5 text-right text-[12px] text-slate-600">{pct(m.f1)}</td>
                        <td className="tabnum px-3 py-3.5 text-right text-[12px] text-slate-600">{pct(m.roc)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-3 divide-x divide-slate-100 border-t border-slate-100 bg-slate-50/40">
                {[['5,265', 'Cohort'], ['26.4%', 'Low-diversity rate'], ['208 / 460', 'True positives / flagged']].map(([v, l]) => (
                  <div key={l} className="px-5 py-3">
                    <div className="tabnum text-[15px] font-semibold text-ink-900">{v}</div>
                    <div className="mt-0.5 text-[10px] text-slate-400">{l}</div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        {/* distribution + files */}
        <div className="mt-5 grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
          <Reveal>
            <div className="card p-6">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                    <Database size={13} className="text-teal-600" /> Label distribution
                  </div>
                  <h3 className="mt-1 text-[16px] font-semibold text-ink-900">Dietary diversity score</h3>
                </div>
                <div className="flex items-center gap-3 text-[10px] text-slate-500">
                  <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-rose-400" /> low (≤ 4)</span>
                  <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-teal-400" /> adequate</span>
                </div>
              </div>

              <div className="mt-5 flex h-[132px] items-end gap-2.5">
                {distribution.map((d) => (
                  <div key={d.score} className="group flex flex-1 flex-col items-center justify-end gap-1.5">
                    <span className="tabnum text-[9.5px] font-medium text-slate-400 opacity-0 transition group-hover:opacity-100">{d.n}</span>
                    <div
                      className={`w-full rounded-t-md transition group-hover:brightness-95 ${d.score <= 4 ? 'bg-rose-400' : 'bg-teal-400'}`}
                      style={{ height: `${Math.max(6, (d.n / maxN) * 100)}px` }}
                    />
                    <span className="tabnum text-[10px] text-slate-500">{d.score}</span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[10.5px] leading-relaxed text-slate-400">
                Mean distinct food groups across two recalls (n = 5,265). Scores ≤ 4 are labelled low diversity, giving a 26.4% positive rate.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="card h-full p-6">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                <Database size={13} className="text-teal-600" /> Source files
              </div>
              <h3 className="mt-1 text-[16px] font-semibold text-ink-900">Public NHANES modules</h3>
              <div className="mt-4 space-y-2">
                {files.map((f) => (
                  <div key={f.name} className="flex items-start justify-between gap-4 rounded-lg border border-slate-100 bg-slate-50/60 px-3 py-2.5">
                    <div>
                      <div className="font-mono text-[11.5px] font-semibold text-ink-800">{f.name}</div>
                      <div className="mt-0.5 text-[10.5px] leading-snug text-slate-500">{f.use}</div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="tabnum text-[11.5px] font-semibold text-ink-900">{f.rows}</div>
                      <div className="text-[9px] text-slate-400">rows</div>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[10.5px] leading-relaxed text-slate-400">
                Data: CDC National Center for Health Statistics, NHANES 2005–06. Public domain, downloaded directly from cdc.gov.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
