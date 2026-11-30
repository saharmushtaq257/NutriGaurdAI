import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import Reveal from './Reveal'

const items = [
  {
    q: 'Is this a medical diagnosis?',
    a: 'No. NutriGuard is an early nutritional risk screening tool. A trained model estimates overall dietary risk, and a separate panel estimates inadequate intake of iron, folate, B12, vitamin D, calcium and vitamin A from the foods you report. It does not diagnose deficiencies, disease or any medical condition, and it is not a blood test. Always speak with a qualified healthcare professional about health concerns.',
  },
  {
    q: 'Is this AI or a rule score?',
    a: 'AI first. When the API is available, the trained scikit-learn model provides the primary screening estimate, with its metrics published on this page. Transparent questionnaire rules take over only if the model or API is unavailable. We never describe the result as a medical prediction.',
  },
  {
    q: 'What does the primary model estimate?',
    a: 'It estimates early dietary risk using a label of low dietary diversity: an average of four or fewer of eight food groups across two 24-hour recalls. It uses demographics, meal pattern and affordability context from NHANES, never the food groups used to build the label. The nutrient panel is a separate intake-pattern estimate from the foods you report.',
  },
  {
    q: 'Where does the training data come from?',
    a: 'Public NHANES 2005–06 files from the US CDC: demographics (DEMO_D), two days of individual food records (DR1IFF_D and DR2IFF_D) and the food-security module (FSQ_D). Food records build the label; meal-timing metadata counts eating occasions. Food groups and nutrients are never model inputs, which prevents leakage.',
  },
  {
    q: 'Why is the model recall 0.75 but precision 0.45?',
    a: 'The threshold is tuned on training folds to catch more at-risk people while keeping precision near 0.45. Missing someone at risk is usually worse than an extra false alarm in a screening context. These numbers describe the trained model only and are published openly so you can judge the trade-off.',
  },
  {
    q: 'Does it work outside the United States?',
    a: 'The method is general, but the model was trained on a US sample with fortified foods. Dietary patterns and fortification differ in South Asia and elsewhere, so performance may change. We state this limitation instead of hiding it, and the rule engine remains as a transparent fallback.',
  },
  {
    q: 'What happens if the API is unavailable?',
    a: 'The frontend falls back to transparent questionnaire scoring. The screening still works, the model probability is shown as a dash, and the result is marked as offline rules so you always know which engine produced it.',
  },
  {
    q: 'Do you store my answers?',
    a: 'The demo does not require an account or collect names or emails. Answers are sent to the local API only to compute the result. A production deployment would need an explicit privacy policy and consent flow.',
  },
]

export default function FAQ() {
  const [open, setOpen] = useState(null)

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
                A transparent early nutrition-risk screen with nutrient-specific intake estimates,
                trained on public data and shipped with its limitations.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {items.map((it, i) => {
                const isOpen = open === i
                return (
                  <div key={it.q} className="px-5 py-4">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpen(isOpen ? null : i)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 text-left"
                    >
                      <span className="text-[13.5px] font-medium text-ink-900">{it.q}</span>
                      <motion.span
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="shrink-0"
                      >
                        <ChevronDown size={16} className="text-slate-400" />
                      </motion.span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          key="answer"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ height: { duration: 0.32, ease: [0.22, 1, 0.36, 1] }, opacity: { duration: 0.22 } }}
                          className="overflow-hidden"
                        >
                          <p className="mt-2.5 pr-8 text-[12.5px] leading-relaxed text-slate-600">{it.a}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
