import { ChevronDown } from 'lucide-react'
import Reveal from './Reveal'

const items = [
  {
    q: 'Is this a medical diagnosis?',
    a: 'No. NutriGuard is a screening tool. It estimates the likelihood of low dietary diversity and food-affordability risk from self-reported answers. It does not diagnose vitamin or mineral deficiencies, disease, or any medical condition. Always speak with a qualified healthcare professional about health concerns.',
  },
  {
    q: 'What exactly does the model predict?',
    a: 'The model estimates whether a person is likely to have low dietary diversity, defined as four or fewer of eight food groups present in a day of food records. Affordability and food-security signals are included because they are strong drivers of that risk.',
  },
  {
    q: 'Where does the training data come from?',
    a: 'Public NHANES 2005–06 files from the US CDC: demographics (DEMO_D), individual food records (DR1IFF_D) and the food-security module (FSQ_D). Food records build the label but are never used as model inputs, which prevents data leakage.',
  },
  {
    q: 'Why is the recall 0.74 but precision 0.44?',
    a: 'The threshold is tuned to catch more at-risk people, because missing someone at risk is usually worse than an extra false alarm in a screening context. That trade-off raises recall and lowers precision. Both numbers are published openly so you can judge the trade-off.',
  },
  {
    q: 'Does it work outside the United States?',
    a: 'The method is general, but the model was trained on a US sample with fortified foods. Dietary patterns and fortification differ in South Asia and elsewhere, so performance may change. We state this limitation instead of hiding it, and the rule engine remains as a transparent fallback.',
  },
  {
    q: 'What happens if the API is unavailable?',
    a: 'The frontend falls back to the same transparent rule engine used as the model baseline. Results are clearly marked as offline rules, so you always know which engine produced the estimate.',
  },
  {
    q: 'Do you store my answers?',
    a: 'The demo does not require an account or collect names or emails. Answers are sent to the local API only to compute the result. A production deployment would need an explicit privacy policy and consent flow.',
  },
]

export default function FAQ() {
  return (
    <section id="faq" className="relative bg-white py-20 sm:py-24">
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-14">
          <Reveal>
            <p className="eyebrow">FAQ</p>
            <h2 className="mt-3 text-[1.9rem] font-semibold leading-[1.12] tracking-[-0.02em] text-ink-900 sm:text-[2.4rem]">
              Questions worth asking.
            </h2>
            <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-slate-600">
              The short answers are here. The full methodology, cleaning report and model metrics live in the
              project repository.
            </p>
            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-slate-400">One-line summary</div>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-600">
                A transparent screening estimate of dietary-diversity risk, trained on public data and shipped
                with its limitations.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {items.map((it) => (
                <details key={it.q} className="group px-5 py-4 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
                    <span className="text-[13.5px] font-medium text-ink-900">{it.q}</span>
                    <ChevronDown size={16} className="shrink-0 text-slate-400 transition group-open:rotate-180" />
                  </summary>
                  <p className="mt-2.5 pr-8 text-[12.5px] leading-relaxed text-slate-600">{it.a}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
