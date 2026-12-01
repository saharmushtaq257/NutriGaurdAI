import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft, ArrowRight, Check, CheckCircle2, Clock, Info, Lock, ShieldCheck, Sparkles,
} from 'lucide-react'
import {
  FOOD_GROUPS, FOOD_FREQUENCY, FOOD_FREQUENCY_OPTIONS,
  fruitsVegFromFoods, groupsFromFoods, proteinFromFoods,
} from '../../lib/screening'

const STEPS = [
  { key: 'profile', title: 'About you', hint: 'Basic context for the screening' },
  { key: 'foods', title: 'Foods you eat', hint: 'How often you eat specific foods' },
  { key: 'diet', title: 'Diet pattern', hint: 'Portion size and supplements' },
  { key: 'access', title: 'Optional context', hint: 'Supporting context only, never the prediction' },
  { key: 'review', title: 'Review', hint: 'Confirm before screening' },
]


const SYMPTOMS = ['Fatigue', 'Hair loss', 'Brittle nails', 'Pale skin', 'Mouth sores', 'Poor wound healing']

const LABELS = {
  sex: { female: 'Female', male: 'Male', other: 'Other / prefer not to say' },
  education: { 1: 'Less than high school', 2: 'Some high school', 3: 'High school / equivalent', 4: 'Some college', 5: 'College graduate' },
  fruits_veg: { daily: 'Daily', sometimes: 'A few times a week', rarely: 'Rarely' },
  protein_frequency: { daily: 'Daily', sometimes: 'A few times a week', rarely: 'Rarely' },
  affordability: { never: 'Never', sometimes: 'Sometimes', often: 'Often' },
  access: { easy: 'Easy', moderate: 'Moderate', difficult: 'Difficult' },
  meals: { 1: '1 or fewer', 2: '2 meals', 3: '3 meals', 4: '4 or more' },
  portion_size: { small: 'Small', medium: 'Medium', large: 'Large' },
}
const label = (key, value) => LABELS[key]?.[value] ?? value ?? '—'

const initial = {
  age: '', sex: '', household_size: '', education: '3',
  meals_per_day: '3',
  food_frequency: {},
  food_groups: [],
  fruits_veg: 'sometimes',
  protein_frequency: 'sometimes',
  affordability: 'never',
  skip_meals: false,
  access: 'easy',
  symptoms: [],
  // New optional fields for nutrient-specific screening. Old answers still work.
  portion_size: 'medium',
  supplement_use: false,
}

export default function ScreeningFlow({ onSubmit, onExit, loading }) {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState(initial)

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))
  const toggleArr = (k, v) =>
    setForm((f) => ({ ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] }))

  // Recording a food frequency re-derives the coarse answers and the group list,
  // so the request always stays compatible with the trained models.
  const setFood = (id, value) => setForm((f) => {
    const food_frequency = { ...f.food_frequency, [id]: value }
    return {
      ...f,
      food_frequency,
      food_groups: groupsFromFoods(food_frequency),
      fruits_veg: fruitsVegFromFoods(food_frequency),
      protein_frequency: proteinFromFoods(food_frequency),
    }
  })

  const answeredFoods = Object.values(form.food_frequency).filter(Boolean).length

  const canContinue = useMemo(() => {
    if (step === 0) {
      const age = Number(form.age)
      const household = form.household_size === '' ? null : Number(form.household_size)
      return age > 0 && age <= 120 && form.sex !== '' && (household === null || (household >= 1 && household <= 50))
    }
    if (step === 1) return answeredFoods >= 6 && form.food_groups.length > 0
    if (step === 2) return form.food_groups.length > 0
    return true
  }, [step, form, answeredFoods])

  const next = () => setStep((s) => Math.min(STEPS.length - 1, s + 1))
  const back = () => (step === 0 ? onExit() : setStep((s) => s - 1))
  const jump = (s) => setStep(s)

  const submit = () => {
    onSubmit({
      ...form,
      age: Number(form.age),
      education: Number(form.education),
      household_size: form.household_size ? Number(form.household_size) : null,
      meals_per_day: Number(form.meals_per_day),
    })
  }

  return (
    <div className="app-bg min-h-screen pt-[72px]">
      <div className="shell grid gap-8 py-10 lg:grid-cols-[260px_1fr] lg:py-14">
        {/* sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <button onClick={onExit} className="mb-6 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-fog-500 hover:text-ink-800">
              <ArrowLeft size={14} /> Back to home
            </button>
            <div className="space-y-1">
              {STEPS.map((s, i) => {
                const done = i < step
                const active = i === step
                return (
                  <div key={s.key} className={`flex items-start gap-3 rounded-xl px-3 py-3 transition ${active ? 'bg-white shadow-sm ring-1 ring-slate-200' : ''}`}>
                    <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold ${done ? 'bg-mint-500 text-white' : active ? 'bg-ink-900 text-white' : 'bg-slate-100 text-fog-500'}`}>
                      {done ? <Check size={12} strokeWidth={3} /> : i + 1}
                    </span>
                    <div>
                      <div className={`text-[13px] font-medium ${active ? 'text-ink-900' : done ? 'text-fog-600' : 'text-fog-500'}`}>{s.title}</div>
                      <div className="mt-0.5 text-[11px] leading-snug text-fog-400">{s.hint}</div>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="mt-8 rounded-xl border border-slate-200 bg-white/60 p-4">
              <div className="flex items-center gap-2 text-[11.5px] font-semibold text-ink-800"><Lock size={12} className="text-teal-600" /> Private by design</div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-fog-500">No account, no name, no email. Answers are used only to generate your screening result.</p>
            </div>
          </div>
        </aside>

        {/* main card */}
        <div className="min-w-0">
          {/* mobile header */}
          <div className="mb-5 lg:hidden">
            <button onClick={onExit} className="mb-4 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-fog-500">
              <ArrowLeft size={14} /> Back
            </button>
            <div className="flex items-center gap-2">
              {STEPS.map((s, i) => (
                <div key={s.key} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-teal-500' : 'bg-slate-200'}`} />
              ))}
            </div>
            <div className="mt-2 text-[11px] text-fog-500">Step {step + 1} of {STEPS.length} · {STEPS[step].title}</div>
          </div>

          <div className="card-light overflow-hidden rounded-3xl">
            <div className="border-b border-slate-100 px-6 py-5 sm:px-8">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-600">Nutrition risk screening</div>
                  <h1 className="mt-1 text-[22px] font-semibold tracking-tight text-ink-900">{STEPS[step].title}</h1>
                  <div className="mt-0.5 text-[11px] text-fog-400">Step {step + 1} of {STEPS.length} · about 3 minutes total</div>
                </div>
                <span className="hidden items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-[10.5px] font-medium text-amber-800 sm:inline-flex">
                  <ShieldCheck size={12} /> Not a diagnosis
                </span>
              </div>
            </div>

            <div className="px-6 py-6 sm:px-8 sm:py-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.25 }}
                >
                  {step === 0 && (
                    <div>
                      <div className="mb-6 rounded-2xl border border-teal-100 bg-gradient-to-br from-teal-50/80 to-white p-4 sm:p-5">
                        <div className="flex items-start gap-3">
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-teal-600 shadow-sm ring-1 ring-teal-100">
                            <Sparkles size={17} />
                          </span>
                          <div>
                            <h2 className="text-[14px] font-semibold text-ink-900">Let’s start with the basics</h2>
                            <p className="mt-1 text-[12px] leading-relaxed text-slate-600">
                              A few details help us compare your answers fairly with the NHANES dataset. No name, email, or account needed.
                            </p>
                          </div>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10.5px] font-medium text-teal-800 ring-1 ring-teal-100"><Clock size={12} /> ~3 minutes</span>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10.5px] font-medium text-teal-800 ring-1 ring-teal-100"><Lock size={12} /> Private</span>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10.5px] font-medium text-teal-800 ring-1 ring-teal-100"><ShieldCheck size={12} /> Screening only</span>
                        </div>
                      </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                          <Field label="Age" required>
                            <input type="number" inputMode="numeric" min="1" max="120" value={form.age} onChange={(e) => set('age', e.target.value)} className="field" placeholder="e.g. 27" />
                          </Field>
                          <Field label="Sex" required hint="Used only to match the NHANES dataset">
                            <select value={form.sex} onChange={(e) => set('sex', e.target.value)} className="field">
                              <option value="">Select…</option>
                              <option value="female">Female</option>
                              <option value="male">Male</option>
                              <option value="other">Other / prefer not to say</option>
                            </select>
                            <p className="mt-1.5 text-[10.5px] leading-snug text-fog-400">
                              The model was trained on binary sex coding; “Other / prefer not to say” is treated as the reference category.
                            </p>
                          </Field>
                          <Field label="Household size" hint="Optional">
                            <input type="number" inputMode="numeric" min="1" max="50" value={form.household_size} onChange={(e) => set('household_size', e.target.value)} className="field" placeholder="e.g. 5" />
                          </Field>
                          <Field label="Meals per day">
                            <select value={form.meals_per_day} onChange={(e) => set('meals_per_day', e.target.value)} className="field">
                              <option value="1">1 or fewer</option>
                              <option value="2">2 meals</option>
                              <option value="3">3 meals</option>
                              <option value="4">4 or more</option>
                            </select>
                          </Field>
                          <Field label="Highest education level" hint="Dataset context">
                            <select value={form.education} onChange={(e) => set('education', e.target.value)} className="field sm:col-span-2">
                              <option value="1">Less than high school</option>
                              <option value="2">Some high school</option>
                              <option value="3">High school / equivalent</option>
                              <option value="4">Some college</option>
                              <option value="5">College graduate</option>
                            </select>
                          </Field>
                        </div>
                    </div>
                  )}

                  {step === 1 && (
                    <div>
                      <div className="mb-5 flex items-start gap-2.5 rounded-xl bg-teal-50/70 px-4 py-3 text-[12px] leading-relaxed text-teal-900">
                        <Info size={15} className="mt-0.5 shrink-0 text-teal-600" />
                        Tell us how often you eat these <strong>foods</strong>. We ask about foods, not nutrients —
                         your answers are converted into the features the trained models expect.
                      </div>

                      <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                        {FOOD_FREQUENCY.map((item) => (
                          <div key={item.id} className="flex flex-col gap-2 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                            <span className="text-[12.5px] font-medium text-ink-900">{item.label}</span>
                            <div className="flex flex-wrap gap-1.5">
                              {FOOD_FREQUENCY_OPTIONS.map((opt) => {
                                const active = form.food_frequency[item.id] === opt.id
                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => setFood(item.id, opt.id)}
                                    className={`rounded-lg border px-2.5 py-1 text-[11.5px] transition ${active ? 'border-teal-500 bg-teal-50 font-semibold text-teal-800 ring-1 ring-teal-500' : 'border-slate-200 bg-white text-fog-600 hover:border-teal-200'}`}
                                  >
                                    {opt.label}
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-fog-500">
                        <span>{answeredFoods} of {FOOD_FREQUENCY.length} answered</span>
                        <span>Answer at least 6. Foods left blank count as rarely eaten.</span>
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div>
                      <div className="mb-5 flex items-start gap-2.5 rounded-xl bg-teal-50/70 px-4 py-3 text-[12px] leading-relaxed text-teal-900">
                        <Info size={15} className="mt-0.5 shrink-0 text-teal-600" />
                        These groups come from your food answers. Adjust them if something is missing, then add
                        <strong> portion size</strong> and <strong>supplement use</strong>.
                      </div>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {FOOD_GROUPS.map((g) => {
                          const active = form.food_groups.includes(g.id)
                          return (
                            <button
                              key={g.id}
                              type="button"
                              aria-pressed={active}
                              onClick={() => toggleArr('food_groups', g.id)}
                              className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${active ? 'border-teal-500 bg-teal-50/70 ring-1 ring-teal-500' : 'border-slate-200 bg-white hover:border-teal-200 hover:bg-slate-50'}`}
                            >
                              <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border ${active ? 'border-teal-600 bg-teal-600 text-white' : 'border-slate-300 bg-white'}`}>
                                {active && <Check size={12} strokeWidth={3} />}
                              </span>
                              <span className="min-w-0">
                                <span className="block text-[13px] font-medium text-ink-900">{g.label}</span>
                                <span className="mt-0.5 block text-[11px] leading-snug text-fog-500">{g.example}</span>
                              </span>
                            </button>
                          )
                        })}
                      </div>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-fog-500">
                        <span>{form.food_groups.length} of {FOOD_GROUPS.length} selected</span>
                        <span>More variety generally means wider nutrient coverage.</span>
                      </div>

                      <div className="mt-6 grid gap-4 sm:grid-cols-2">
                        <Field label="Typical portion size" hint="optional">
                          <select value={form.portion_size} onChange={(e) => set('portion_size', e.target.value)} className="field">
                            <option value="small">Small</option>
                            <option value="medium">Medium (average)</option>
                            <option value="large">Large</option>
                          </select>
                        </Field>
                        <Field label="Multivitamin or supplements" hint="optional">
                          <select value={form.supplement_use ? 'yes' : 'no'} onChange={(e) => set('supplement_use', e.target.value === 'yes')} className="field">
                            <option value="no">No</option>
                            <option value="yes">Yes, most days</option>
                          </select>
                        </Field>
                      </div>
                      <p className="mt-3 text-[10.5px] leading-relaxed text-fog-400">
                        Both questions are optional. Leaving the defaults keeps your answers compatible with earlier versions of the tool.
                      </p>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-7">
                      <div className="flex items-start gap-2.5 rounded-xl bg-slate-50 px-4 py-3 text-[12px] leading-relaxed text-fog-600">
                        <Info size={15} className="mt-0.5 shrink-0 text-fog-400" />
                        This step is optional supporting context. It never produces the nutrient estimate — the
                        trained dietary-intake models do — and you can skip it.
                      </div>
                      <Question label="In the past month, how often could you not afford balanced meals?">
                        <div className="grid gap-2.5 sm:grid-cols-3">
                          {[['never', 'Never'], ['sometimes', 'Sometimes'], ['often', 'Often']].map(([v, l]) => (
                            <Choice key={v} active={form.affordability === v} onClick={() => set('affordability', v)} label={l} />
                          ))}
                        </div>
                      </Question>

                      <Question label="How easy is it to get fresh food near you?">
                        <div className="grid gap-2.5 sm:grid-cols-3">
                          {[['easy', 'Easy'], ['moderate', 'Moderate'], ['difficult', 'Difficult']].map(([v, l]) => (
                            <Choice key={v} active={form.access === v} onClick={() => set('access', v)} label={l} />
                          ))}
                        </div>
                      </Question>

                      <Question label="Do you skip meals because of cost or availability?">
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          <Choice active={!form.skip_meals} onClick={() => set('skip_meals', false)} label="No" />
                          <Choice active={form.skip_meals} onClick={() => set('skip_meals', true)} label="Yes" />
                        </div>
                      </Question>

                      <Question label="Any of these in the last few weeks?" hint="(optional)">
                        <div className="flex flex-wrap gap-2">
                          {SYMPTOMS.map((s) => {
                            const active = form.symptoms.includes(s)
                            return (
                              <button key={s} type="button" onClick={() => toggleArr('symptoms', s)} aria-pressed={active}
                                className={`rounded-full border px-3.5 py-1.5 text-[12px] transition ${active ? 'border-ink-800 bg-ink-900 text-white' : 'border-slate-200 bg-white text-fog-600 hover:border-slate-300'}`}>
                                {s}
                              </button>
                            )
                          })}
                        </div>
                        <p className="mt-2 text-[11px] leading-relaxed text-fog-400">These are non-specific and are used as context only — they never trigger a diagnosis.</p>
                      </Question>
                    </div>
                  )}

                  {step === 4 && (
                    <div className="space-y-5">
                      <ReviewSection title="About you" onEdit={() => jump(0)}>
                        <Summary label="Age" value={form.age} />
                        <Summary label="Sex" value={label('sex', form.sex)} />
                        <Summary label="Household size" value={form.household_size || '—'} />
                        <Summary label="Meals per day" value={label('meals', form.meals_per_day)} />
                        <Summary label="Education" value={label('education', form.education)} />
                      </ReviewSection>

                      <ReviewSection title="Foods you eat" onEdit={() => jump(1)}>
                        <Summary
                          label="Answered"
                          value={`${answeredFoods} of ${FOOD_FREQUENCY.length} foods`}
                        />
                        <Summary
                          label="Most days or daily"
                          value={FOOD_FREQUENCY
                            .filter((i) => ['daily', 'most_days'].includes(form.food_frequency[i.id]))
                            .map((i) => i.label)
                            .join(', ') || 'None reported'}
                          wide
                        />
                        <Summary
                          label="A few times a week"
                          value={FOOD_FREQUENCY
                            .filter((i) => form.food_frequency[i.id] === 'weekly')
                            .map((i) => i.label)
                            .join(', ') || 'None reported'}
                          wide
                        />
                      </ReviewSection>

                      <ReviewSection title="Diet pattern" onEdit={() => jump(2)}>
                        <Summary label="Food groups" value={`${form.food_groups.length} / ${FOOD_GROUPS.length}`} />
                        <Summary label="Selected groups" value={form.food_groups.map((id) => FOOD_GROUPS.find((g) => g.id === id)?.label).filter(Boolean).join(', ')} wide />
                        <Summary label="Typical portion" value={label('portion_size', form.portion_size)} />
                        <Summary label="Supplements" value={form.supplement_use ? 'Most days' : 'No'} />
                      </ReviewSection>

                      <ReviewSection title="Optional context" onEdit={() => jump(3)}>
                        <Summary label="Cannot afford balanced meals" value={label('affordability', form.affordability)} />
                        <Summary label="Fresh food access" value={label('access', form.access)} />
                        <Summary label="Skips meals due to cost" value={form.skip_meals ? 'Yes' : 'No'} />
                        <Summary label="Symptoms noted" value={form.symptoms.length ? form.symptoms.join(', ') : 'None reported'} wide />
                      </ReviewSection>

                      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[12px] leading-relaxed text-amber-900">
                        <ShieldCheck size={15} className="mt-0.5 shrink-0 text-amber-600" />
                        <span><strong>Before you continue:</strong> this produces a screening estimate from your answers. It is not a medical diagnosis and does not replace a healthcare professional.</span>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-6 py-4 sm:px-8">
              <button onClick={back} className="rounded-xl px-4 py-2.5 text-[13px] font-medium text-fog-500 transition hover:bg-white hover:text-ink-800">
                {step === 0 ? 'Cancel' : 'Back'}
              </button>

              <div className="flex items-center gap-3">
                {step < STEPS.length - 1 ? (
                  <button
                    onClick={next}
                    disabled={!canContinue}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-ink-950 px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-ink-900 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Continue <ArrowRight size={15} />
                  </button>
                ) : (
                  <button
                    onClick={submit}
                    disabled={loading}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-700 to-teal-600 px-5 py-2.5 text-[13px] font-semibold text-white shadow-lg shadow-teal-700/25 transition hover:brightness-110 disabled:opacity-60"
                  >
                    {loading ? 'Screening…' : <><Sparkles size={15} /> Get my result</>}
                  </button>
                )}
              </div>
            </div>
          </div>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] text-fog-400">
            <CheckCircle2 size={12} className="text-mint-500" /> Your answers stay on your device unless you submit for screening.
          </p>
        </div>
      </div>
    </div>
  )
}

function Field({ label, required, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-1 text-[13px] font-medium text-ink-800">
        {label}{required && <span className="text-red-400">*</span>}
        {hint && <span className="ml-1 text-[11px] font-normal text-fog-400">{hint}</span>}
      </span>
      {children}
    </label>
  )
}

function Question({ label, hint, children }) {
  return (
    <div>
      <div className="mb-2 text-[13px] font-medium text-ink-800">
        {label}{hint && <span className="ml-1 text-[11px] font-normal text-fog-400">{hint}</span>}
      </div>
      {children}
    </div>
  )
}

function Choice({ active, onClick, label }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active}
      className={`rounded-xl border px-3.5 py-3 text-[13px] font-medium transition ${active ? 'border-teal-500 bg-teal-50/70 text-teal-900 ring-1 ring-teal-500' : 'border-slate-200 bg-white text-fog-600 hover:border-teal-200'}`}>
      {label}
    </button>
  )
}

function ReviewSection({ title, onEdit, children }) {
  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 className="text-[13px] font-semibold text-ink-900">{title}</h2>
        <button onClick={onEdit} className="rounded-lg px-2 py-1 text-[11.5px] font-medium text-teal-700 transition hover:bg-teal-50">
          Edit
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">{children}</div>
    </section>
  )
}

function Summary({ label, value, wide = false }) {
  return (
    <div className={`rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 ${wide ? 'sm:col-span-2' : ''}`}>
      <div className="text-[11px] text-fog-500">{label}</div>
      <div className="mt-0.5 text-[13px] font-medium leading-snug text-ink-900">{String(value || '—')}</div>
    </div>
  )
}
