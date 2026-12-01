import { Sprout, Wallet, Check } from 'lucide-react'
import Reveal from './Reveal'
import { FOOD_GROUPS } from '../../lib/screening'

const budget = [
  { food: 'Lentils / dal', why: 'Protein, iron, folate', cost: 'Low' },
  { food: 'Eggs', why: 'Complete protein, B12', cost: 'Low' },
  { food: 'Dark leafy greens', why: 'Iron, vitamin A, folate', cost: 'Low' },
  { food: 'Peanuts & sesame', why: 'Healthy fats, zinc', cost: 'Low' },
  { food: 'Seasonal fruit', why: 'Vitamin C, fiber', cost: 'Low' },
  { food: 'Small fish', why: 'Calcium, B12, protein', cost: 'Medium' },
]

export default function FoodGuidance() {
  return (
    <section id="foods" className="relative border-y border-slate-200 bg-slate-50/70 py-20 sm:py-24">
      <div className="shell">
        <Reveal>
          <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr] lg:items-end">
            <div>
              <p className="eyebrow">Food guidance</p>
              <h2 className="mt-3 text-[1.9rem] font-semibold leading-[1.12] tracking-[-0.02em] text-ink-900 sm:text-[2.5rem]">
                Ten groups. One practical checklist.
              </h2>
            </div>
            <p className="max-w-md text-[14.5px] leading-relaxed text-slate-600">
              Your food answers and the recommendation engine share one food-group vocabulary, so every
              suggestion maps directly to something you can buy and cook.
            </p>
          </div>
        </Reveal>

        <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {FOOD_GROUPS.map((g, i) => (
            <Reveal key={g.id} delay={Math.min(i * 0.03, 0.2)}>
              <div className="card card-hover h-full p-4">
                <div className="flex items-start justify-between">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-teal-50 text-[11px] font-bold text-teal-700 ring-1 ring-teal-100">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <Check size={13} className="mt-1 text-mint-500" />
                </div>
                <div className="mt-3 text-[13px] font-semibold leading-snug text-ink-900">{g.label}</div>
                <div className="mt-1 text-[10.5px] leading-snug text-slate-400">{g.example}</div>
                <div className="mt-3 inline-flex rounded-md bg-slate-50 px-2 py-1 text-[9.5px] font-medium text-slate-600 ring-1 ring-slate-100">{g.nutrient}</div>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <Reveal>
            <div className="card overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  <Wallet size={13} className="text-teal-600" /> Nutrient-dense picks
                </div>
                <span className="text-[10px] text-slate-400">Budget-aware, nutrient-dense</span>
              </div>
              <div className="divide-y divide-slate-100">
                {budget.map((b) => (
                  <div key={b.food} className="flex items-center justify-between gap-3 px-5 py-2.5">
                    <div className="min-w-0">
                      <div className="text-[12px] font-medium text-ink-900">{b.food}</div>
                      <div className="text-[10px] text-slate-400">{b.why}</div>
                    </div>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-semibold ${b.cost === 'Low' ? 'bg-mint-50 text-mint-600' : 'bg-amber-50 text-amber-700'}`}>{b.cost} cost</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="flex h-full flex-col justify-between rounded-2xl border border-teal-100 bg-gradient-to-br from-teal-50/80 to-white p-6">
              <div>
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-teal-700 shadow-sm ring-1 ring-teal-100"><Sprout size={18} /></span>
                <h3 className="mt-4 text-[16px] font-semibold text-ink-900">Why foods, not nutrients?</h3>
                <p className="mt-2 text-[12.5px] leading-relaxed text-slate-600">
                  People can answer “how often do you eat eggs?” reliably. They cannot reliably estimate
                  milligrams of iron. We ask about real foods, then map the answers onto the food groups the
                  models were trained on — so the questionnaire stays honest and the model stays usable.
                </p>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2">
                {[['12', 'foods asked'], ['8', 'nutrient models'], ['~3 min', 'to complete'], ['0', 'personal identifiers']].map(([v, l]) => (
                  <div key={l} className="rounded-lg border border-white bg-white/80 px-3 py-2">
                    <div className="tabnum text-[15px] font-semibold text-ink-900">{v}</div>
                    <div className="text-[9.5px] leading-tight text-slate-500">{l}</div>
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
