import { Activity, ArrowRight, EyeOff, Layers } from 'lucide-react'
import Reveal from './Reveal'

const cards = [
  {
    icon: EyeOff,
    title: 'Risk is often invisible',
    body: 'Nutritional gaps rarely show up as obvious illness. People can look healthy while eating the same narrow set of foods for months.',
    stat: '1 in 4',
    statLabel: 'NHANES adults had iron intake below the EAR',
  },
  {
    icon: Layers,
    title: 'Dietary intake is measurable',
    body: 'Two 24-hour dietary recalls averaged against the Estimated Average Requirement give a nutrient-specific label — no blood test or clinic visit required.',
    stat: '8',
    statLabel: 'nutrient intake models, one per nutrient',
  },
  {
    icon: Activity,
    title: 'Nutrient gaps are predictable',
    body: 'What someone eats, how often and how much can flag possible shortfalls in iron, folate, B12, vitamin D, vitamin C, vitamin A, B6 and calcium. Cost and access are only supporting context.',
    stat: '0.79',
    statLabel: 'ROC-AUC for the vitamin C model (range 0.66–0.79)',
  },
]

export default function Problem() {
  return (
    <section id="platform" className="relative bg-white py-20 sm:py-24">
      <div className="shell">
        <Reveal>
          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <p className="eyebrow">The problem</p>
              <h2 className="mt-3 max-w-2xl text-[1.9rem] font-semibold leading-[1.12] tracking-[-0.02em] text-ink-900 sm:text-[2.5rem]">
                Healthy-looking can still mean undernourished.
              </h2>
            </div>
            <p className="max-w-md text-[14.5px] leading-relaxed text-slate-600">
              NutriGuard asks a focused question: <strong className="font-semibold text-ink-900">how likely is inadequate nutrient intake from a person's diet?</strong>{' '}
              Not a diagnosis — a fast, transparent first check you can act on.
            </p>
          </div>
        </Reveal>

        <div className="mt-11 grid gap-4 md:grid-cols-3">
          {cards.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.07}>
              <div className="card card-hover group relative h-full overflow-hidden p-6">
                <div className="flex items-start justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-xl border border-teal-100 bg-teal-50 text-teal-700">
                    <c.icon size={20} />
                  </span>
                  <span className="font-mono text-[10.5px] tracking-[0.18em] text-slate-300">0{i + 1}</span>
                </div>
                <h3 className="mt-5 text-[16.5px] font-semibold text-ink-900">{c.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-600">{c.body}</p>
                <div className="mt-5 flex items-end justify-between border-t border-slate-100 pt-4">
                  <div>
                    <div className="tabnum text-[24px] font-semibold leading-none text-ink-900">{c.stat}</div>
                    <div className="mt-1 text-[10.5px] leading-tight text-slate-400">{c.statLabel}</div>
                  </div>
                  <ArrowRight size={15} className="mb-1 shrink-0 text-teal-500 opacity-0 transition group-hover:opacity-100" />
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
