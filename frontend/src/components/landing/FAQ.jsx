import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown } from 'lucide-react'
import Reveal from './Reveal'

const items = [
  {
    q: 'Is this a medical diagnosis?',
    a: 'No. NutriGuard is an early nutritional risk screening tool. Eight locally trained models estimate the risk of inadequate dietary intake for iron, folate, B12, vitamin D, vitamin C, vitamin A, B6 and calcium from the foods you report. Labels come from dietary intake, not blood tests. It does not diagnose deficiencies, disease or any medical condition. Always speak with a qualified healthcare professional about health concerns.',
  },
  {
    q: 'Is this AI or a rule score?',
    a: 'AI first, locally. When the API is available, eight scikit-learn models — one per nutrient — provide the primary screening result, with metrics published in the model card and README. Transparent intake estimates and questionnaire rules take over only if the models or API are unavailable. No external AI service is used, and we never describe the result as a medical prediction.',
  },
  {
    q: 'What do the nutrient models estimate?',
    a: 'Each model estimates the risk that reported dietary intake falls below that nutrient’s EAR / adult reference value. The label is built from the average of two 24-hour dietary recalls — not from blood tests. Inputs are questionnaire-compatible: how often you eat specific foods, portion size, supplement use and basic demographics. The overall dietary-diversity band is secondary context.',
  },
  {
    q: 'Where does the training data come from?',
    a: 'Public NHANES files from the US CDC. Iron, folate, B12, vitamin C, vitamin A and B6 use 2005–06; vitamin D and calcium use 2007–08 because the earlier total nutrient files lack vitamin D. Files include DEMO, DR1IFF, DR2IFF, DR1TOT, DR2TOT, FSQ and DSQ1, merged on SEQN. Two reliable recall days are required. Labels use dietary intake only — never blood tests or biomarkers.',
  },
  {
    q: 'Why do some nutrients show high recall but modest precision?',
    a: 'Thresholds are tuned on training folds to catch more people with possible inadequate intake while keeping precision reasonable. Missing someone at risk is usually worse than an extra flag in screening. The nutrient models vary: vitamin C has ROC-AUC 0.785, while vitamin D is only 0.664 and B12 is weak. All metrics are published openly so you can judge the trade-off.',
  },
  {
    q: 'Does it work outside the United States?',
    a: 'Partly verified. The models were frozen and tested on an independent NHANES 2007–08 cohort without retraining: seven of eight kept ROC-AUC 0.72–0.80 (iron 0.765, folate 0.753, vitamin C 0.767, B6 0.795, calcium 0.784). That is temporal generalisation, not proof for South Asia — the training data is a US sample with fortified foods, so performance may change there. We state this instead of hiding it, and the rule engine remains as a transparent fallback.',
  },
  {
    q: 'What happens if the API is unavailable?',
    a: 'The frontend falls back to transparent intake estimates and questionnaire rules. The screening still works, model probabilities are shown as dashes, and the result is marked as offline rules so you always know which engine produced it.',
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
