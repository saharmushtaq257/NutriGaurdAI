import { useState } from 'react'
import { FOOD_GROUPS, calculateScreening } from '../utils/screening'

const STEPS = ['Basic Info', 'Dietary Diversity', 'Affordability & Access', 'Review']

export default function ScreeningForm({ onComplete, onCancel }) {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({
    age: '', sex: '', householdSize: '',
    foodGroups: [], mealsPerDay: '3', fruitsVeg: 'sometimes', proteinFrequency: 'sometimes',
    affordability: 'never', skipMeals: 'no', access: 'easy',
  })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const toggleGroup = (id) => setForm(f => ({ ...f, foodGroups: f.foodGroups.includes(id) ? f.foodGroups.filter(g => g !== id) : [...f.foodGroups, id] }))

  const canNext = () => {
    if (step === 0) return form.age && form.sex
    if (step === 1) return form.foodGroups.length > 0
    if (step === 2) return form.affordability && form.skipMeals
    return true
  }

  const submit = () => {
    const result = calculateScreening(form)
    onComplete(form, result)
  }

  return (
    <div className="min-h-[calc(100vh-73px)] bg-surface py-10 px-6">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <button onClick={onCancel} className="text-sm text-muted hover:text-brand-700 mb-4 inline-flex items-center gap-1">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg> Back to home
          </button>
          <h1 className="text-3xl font-bold text-ink">Nutrition Risk Screening</h1>
          <p className="text-muted mt-2">Answer honestly for the most useful screening result. Takes about 3 minutes.</p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between text-xs font-medium mb-2">
            {STEPS.map((s, i) => (
              <span key={s} className={i <= step ? 'text-brand-700' : 'text-slate-400'}>{s}</span>
            ))}
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-brand-600 rounded-full transition-all duration-500" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 md:p-8">
          {step === 0 && (
            <div className="space-y-6">
              <SectionTitle title="Basic Information" desc="This helps us contextualize your screening. No identifying data is required." />
              <div className="grid md:grid-cols-2 gap-5">
                <Field label="Age">
                  <input type="number" min="1" max="120" value={form.age} onChange={e => set('age', e.target.value)} className="input" placeholder="e.g. 25" />
                </Field>
                <Field label="Sex">
                  <select value={form.sex} onChange={e => set('sex', e.target.value)} className="input">
                    <option value="">Select...</option>
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="other">Other / Prefer not to say</option>
                  </select>
                </Field>
                <Field label="Household size (optional)">
                  <input type="number" min="1" max="20" value={form.householdSize} onChange={e => set('householdSize', e.target.value)} className="input" placeholder="e.g. 4" />
                </Field>
                <Field label="Meals per day">
                  <select value={form.mealsPerDay} onChange={e => set('mealsPerDay', e.target.value)} className="input">
                    <option value="1">1 or fewer</option>
                    <option value="2">2 meals</option>
                    <option value="3">3 meals</option>
                    <option value="4">4+ meals</option>
                  </select>
                </Field>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6">
              <SectionTitle title="Dietary Diversity" desc="Select all food groups you regularly consume during a typical week." />
              <div className="grid sm:grid-cols-2 gap-3">
                {FOOD_GROUPS.map(g => {
                  const active = form.foodGroups.includes(g.id)
                  return (
                    <button key={g.id} type="button" onClick={() => toggleGroup(g.id)}
                      className={`text-left p-4 rounded-xl border transition ${active ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500' : 'border-slate-200 hover:border-brand-200'}`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-md border grid place-items-center ${active ? 'bg-brand-600 border-brand-600 text-white' : 'border-slate-300'}`}>
                          {active && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M20 6L9 17l-5-5"/></svg>}
                        </div>
                        <div>
                          <div className="font-medium text-sm text-ink">{g.label}</div>
                          <div className="text-xs text-muted">{g.example}</div>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
              <div className="grid md:grid-cols-2 gap-5">
                <Field label="How often do you eat fruits/vegetables?">
                  <select value={form.fruitsVeg} onChange={e => set('fruitsVeg', e.target.value)} className="input">
                    <option value="daily">Daily</option>
                    <option value="sometimes">A few times a week</option>
                    <option value="rarely">Rarely</option>
                  </select>
                </Field>
                <Field label="How often do you eat protein sources?">
                  <select value={form.proteinFrequency} onChange={e => set('proteinFrequency', e.target.value)} className="input">
                    <option value="daily">Daily</option>
                    <option value="sometimes">A few times a week</option>
                    <option value="rarely">Rarely</option>
                  </select>
                </Field>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <SectionTitle title="Affordability & Access" desc="Food access and affordability are important factors in nutrition risk." />
              <Field label="In the past month, how often were you unable to afford a balanced meal?">
                <div className="grid sm:grid-cols-3 gap-3">
                  {[['never', 'Never'], ['sometimes', 'Sometimes'], ['often', 'Often']].map(([v, l]) => (
                    <RadioCard key={v} active={form.affordability === v} onClick={() => set('affordability', v)} label={l} />
                  ))}
                </div>
              </Field>
              <Field label="Do you skip meals because of cost or availability?">
                <div className="grid sm:grid-cols-2 gap-3">
                  {[['no', 'No'], ['yes', 'Yes']].map(([v, l]) => (
                    <RadioCard key={v} active={form.skipMeals === v} onClick={() => set('skipMeals', v)} label={l} />
                  ))}
                </div>
              </Field>
              <Field label="How easy is it to access fresh food near you?">
                <div className="grid sm:grid-cols-3 gap-3">
                  {[['easy', 'Easy'], ['moderate', 'Moderate'], ['difficult', 'Difficult']].map(([v, l]) => (
                    <RadioCard key={v} active={form.access === v} onClick={() => set('access', v)} label={l} />
                  ))}
                </div>
              </Field>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <SectionTitle title="Review your answers" desc="Confirm your responses before getting your screening result." />
              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <ReviewItem label="Age" value={form.age} />
                <ReviewItem label="Sex" value={form.sex} />
                <ReviewItem label="Meals/day" value={form.mealsPerDay} />
                <ReviewItem label="Food groups" value={`${form.foodGroups.length} / ${FOOD_GROUPS.length}`} />
                <ReviewItem label="Fruits/vegetables" value={form.fruitsVeg} />
                <ReviewItem label="Protein frequency" value={form.proteinFrequency} />
                <ReviewItem label="Affordability challenge" value={form.affordability} />
                <ReviewItem label="Skip meals (cost)" value={form.skipMeals} />
              </div>
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
                <strong>Before you continue:</strong> This tool provides a screening estimate based on your answers. It is <strong>not a medical diagnosis</strong>.
              </div>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between">
            <button onClick={() => step === 0 ? onCancel() : setStep(s => s - 1)} className="px-5 py-2.5 rounded-xl text-sm font-medium text-muted hover:text-ink hover:bg-slate-50 transition">
              {step === 0 ? 'Cancel' : 'Back'}
            </button>
            {step < STEPS.length - 1 ? (
              <button onClick={() => setStep(s => s + 1)} disabled={!canNext()} className="bg-brand-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-brand-700 transition disabled:opacity-40 disabled:cursor-not-allowed">
                Continue
              </button>
            ) : (
              <button onClick={submit} className="bg-brand-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-brand-700 transition shadow-md shadow-brand-600/20">
                Get My Screening Result
              </button>
            )}
          </div>
        </div>
      </div>
      <style>{`.input{width:100%;padding:0.7rem 0.9rem;border:1px solid #e2e8f0;border-radius:0.75rem;font-size:0.95rem;outline:none;background:white}.input:focus{border-color:#22b3b4;box-shadow:0 0 0 3px rgba(34,179,180,0.12)}`}</style>
    </div>
  )
}

function SectionTitle({ title, desc }) {
  return <div><h2 className="text-xl font-semibold text-ink">{title}</h2><p className="text-muted text-sm mt-1">{desc}</p></div>
}
function Field({ label, children }) {
  return <label className="block"><div className="text-sm font-medium text-ink mb-1.5">{label}</div>{children}</label>
}
function RadioCard({ active, onClick, label }) {
  return <button type="button" onClick={onClick} className={`p-3.5 rounded-xl border text-sm font-medium transition ${active ? 'border-brand-500 bg-brand-50 text-brand-800 ring-1 ring-brand-500' : 'border-slate-200 text-muted hover:border-brand-200'}`}>{label}</button>
}
function ReviewItem({ label, value }) {
  return <div className="p-3 rounded-xl bg-slate-50 border border-slate-100"><div className="text-xs text-muted mb-0.5">{label}</div><div className="font-medium text-ink capitalize">{String(value || '-')}</div></div>
}
