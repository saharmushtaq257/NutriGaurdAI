import { Database, FlaskConical, GitBranch, ShieldAlert, Info } from 'lucide-react'
import Reveal from './Reveal'

// Worked example: the vitamin C intake-adequacy model. All eight nutrient
// models have their own published metrics in ml/outputs_nutrients/metrics.json.
const metrics = [
  { k: 'Recall', v: 0.990, hint: 'vitamin C model · at-risk share correctly flagged', tone: 'bg-teal-500' },
  { k: 'Precision', v: 0.483, hint: 'vitamin C model · flagged share truly below reference', tone: 'bg-mint-500' },
  { k: 'F1 score', v: 0.649, hint: 'vitamin C model · balance of precision and recall', tone: 'bg-teal-400' },
  { k: 'ROC-AUC', v: 0.785, hint: 'vitamin C model · ranking ability vs 0.5 chance', tone: 'bg-amber-400' },
]

const notes = [
  { icon: Database, t: 'Dietary intake labels', d: 'Eight models use NHANES 2005–06 and 2007–08 two-day food records. Each label is inadequate intake versus EAR / adult reference — never a blood test or biomarker.' },
  { icon: GitBranch, t: 'Nutrient models first', d: 'One trained model per nutrient (iron, B12, vitamin D, folate, vitamin C, vitamin A, B6, calcium) is the primary result. Overall diversity and affordability are secondary context.' },
  { icon: GitBranch, t: 'Baseline first', d: 'A transparent rule baseline is compared against logistic regression and random forest on a held-out 20% test set.' },
  { icon: FlaskConical, t: 'Reproducible', d: 'Fixed seed, one deterministic split, thresholds tuned on training folds only, metrics saved to JSON.' },
  { icon: ShieldAlert, t: 'Population mismatch', d: 'NHANES is a US sample with fortified foods; performance may differ in South Asia. Stated openly in the model card.' },
]

const limits = [
  'Screening estimate, not a medical diagnosis.',
  'NHANES is a US sample; dietary patterns differ elsewhere.',
  'Two recall days reduce single-day noise but still do not fully capture usual intake.',
  'Survey weights are not applied, so this is not a national prevalence estimate.',
  'Nutrient risks estimate inadequate intake from reported foods; they are not blood tests or deficiency diagnoses.',
  'Vitamin D (ROC-AUC 0.664) and B12 discriminate weakly; treat them as rough flags.',
  'Questionnaire habits are mapped onto model features with documented approximations.',
]

export default function Evidence() {
  return (
    <section id="evidence" className="relative bg-white py-20 sm:py-24">
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.02fr] lg:gap-14">
          <Reveal>
            <p className="eyebrow">Model card</p>
            <h2 className="mt-3 text-[1.9rem] font-semibold leading-[1.12] tracking-[-0.02em] text-ink-900 sm:text-[2.4rem]">
              Clinical honesty is a feature.
            </h2>
            <p className="mt-4 max-w-md text-[14.5px] leading-relaxed text-slate-600">
              A screening tool earns trust by being explicit about what it measures, how well it performs, and
              where it fails. NutriGuard ships with a model card, not just a score.
            </p>

            <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
              <div className="flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-wider text-amber-800">
                <ShieldAlert size={14} /> Scope of the claim
              </div>
              <p className="mt-2 text-[12.5px] leading-relaxed text-amber-900/80">
                NutriGuard estimates the likelihood of <strong className="font-semibold text-amber-900">inadequate nutrient intake from dietary patterns</strong>.
                It does not diagnose vitamin or mineral deficiencies, and it is not a substitute for clinical assessment.
              </p>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {notes.map((n) => (
                <div key={n.t} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                  <div className="flex items-center gap-2 text-[12px] font-semibold text-ink-900"><n.icon size={14} className="text-teal-600" />{n.t}</div>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-500">{n.d}</p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-400">Held-out test metrics</div>
                  <div className="mt-0.5 text-[15.5px] font-semibold text-ink-900">8 nutrient models · v3.0</div>
                </div>
                <span className="rounded-full border border-teal-100 bg-teal-50 px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-wider text-teal-700">trained</span>
              </div>

              <div className="divide-y divide-slate-100">
                {metrics.map((m) => (
                  <div key={m.k} className="px-6 py-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <div className="text-[13px] font-medium text-ink-900">{m.k}</div>
                      <div className="tabnum text-[19px] font-semibold text-ink-900">{m.v.toFixed(3)}</div>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div className={`h-full rounded-full ${m.tone}`} style={{ width: `${m.v * 100}%` }} />
                    </div>
                    <div className="mt-1.5 text-[10.5px] text-slate-400">{m.hint}</div>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-100 bg-slate-50/50 px-6 py-4">
                <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  <Info size={12} className="text-slate-500" /> Known limitations
                </div>
                <ul className="mt-2 space-y-1.5">
                  {limits.map((l) => (
                    <li key={l} className="flex gap-2 text-[11.5px] leading-snug text-slate-500">
                      <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-slate-300" />
                      {l}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-3 divide-x divide-slate-100 border-t border-slate-100">
                {[['Dataset', 'NHANES 2005–08'], ['Target', 'Inadequate intake'], ['Cohort', '8,841']].map(([k, v]) => (
                  <div key={k} className="px-5 py-3.5">
                    <div className="font-mono text-[9px] uppercase tracking-wider text-slate-400">{k}</div>
                    <div className="mt-1 text-[11.5px] font-medium text-ink-800">{v}</div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
