import { ClipboardList, ShieldCheck, Cpu, Utensils } from 'lucide-react'
import Reveal from './Reveal'

const steps = [
  {
    icon: ClipboardList,
    n: '01',
    title: 'Answer a short questionnaire',
    body: 'How often you eat 12 everyday foods, your portion size and supplement use, plus basic demographics. Affordability and access are optional context. No account, no name, no lab tests.',
    meta: '~3 minutes · food-based questions',
  },
  {
    icon: ShieldCheck,
    n: '02',
    title: 'Answers are validated',
    body: 'The FastAPI backend checks types, ranges and allowed values, then maps habits onto the exact feature space the model was trained on.',
    meta: 'Pydantic validation · HTTP 422 on bad input',
  },
  {
    icon: Cpu,
    n: '03',
    title: 'The models screen',
    body: 'Your food answers become the food-group features the models expect, and eight nutrient-specific models each estimate the risk of inadequate intake.',
    meta: '8 models · one per nutrient · thresholds tuned on training folds',
  },
  {
    icon: Utensils,
    n: '04',
    title: 'You get practical next steps',
    body: 'A risk band and model probability for iron, folate, B12, vitamin D, vitamin C, vitamin A, B6 and calcium, the foods driving it, and food-based suggestions — plus a screening disclaimer.',
    meta: 'Downloadable PDF · not a diagnosis',
  },
]

export default function Method() {
  return (
    <section id="method" className="relative border-y border-slate-200 bg-slate-50/70 py-20 sm:py-24">
      <div className="shell">
        <Reveal>
          <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr] lg:items-end">
            <div>
              <p className="eyebrow">How it works</p>
              <h2 className="mt-3 text-[1.9rem] font-semibold leading-[1.12] tracking-[-0.02em] text-ink-900 sm:text-[2.5rem]">
                Four stages, fully explainable.
              </h2>
            </div>
            <p className="max-w-md text-[14.5px] leading-relaxed text-slate-600">
              Every stage is designed so a judge — or a user — can see exactly how an answer becomes a risk estimate.
              Nothing is a black box.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.06}>
              <div className="card card-hover flex h-full gap-4 p-5 sm:p-6">
                <div className="flex flex-col items-center">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-teal-500 to-mint-500 text-white shadow-sm shadow-teal-500/25">
                    <s.icon size={19} />
                  </span>
                  {i < steps.length - 2 && <span className="mt-2 hidden h-full w-px bg-slate-200 lg:block" />}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10.5px] tracking-[0.18em] text-teal-600">STEP {s.n}</span>
                  </div>
                  <h3 className="mt-1 text-[16px] font-semibold text-ink-900">{s.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">{s.body}</p>
                  <div className="mt-3 inline-flex rounded-md bg-slate-50 px-2 py-1 font-mono text-[10px] text-slate-500 ring-1 ring-slate-100">{s.meta}</div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.12}>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <div className="flex min-w-max items-center gap-3 px-5 py-3.5 font-mono text-[10px] uppercase tracking-[0.14em] text-slate-400">
              {['Questionnaire', 'Validation', 'Feature mapping', 'Explainable model', 'Risk + factors', 'Recommendations'].map((p, i, arr) => (
                <div key={p} className="flex items-center gap-3">
                  <span className={i === 3 ? 'font-semibold text-teal-700' : ''}>{p}</span>
                  {i < arr.length - 1 && <span className="text-teal-400">→</span>}
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
