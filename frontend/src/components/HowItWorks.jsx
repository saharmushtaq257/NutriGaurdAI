const steps = [
  {
    title: 'Answer simple questions',
    desc: 'Tell us about your food groups, meal patterns, affordability, and relevant context in a 3-minute questionnaire.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
    ),
  },
  {
    title: 'AI screens your responses',
    desc: 'Our model analyzes dietary diversity and affordability signals to estimate potential nutrition risk - never a medical diagnosis.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a4 4 0 0 0-4 4v2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2h-2V6a4 4 0 0 0-4-4z"/><circle cx="12" cy="15" r="2"/></svg>
    ),
  },
  {
    title: 'Get clear, actionable guidance',
    desc: 'See your risk level, contributing factors, and affordable, culturally relevant food recommendations with trusted sources.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/></svg>
    ),
  },
]

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 px-6 bg-white">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <p className="text-brand-600 font-semibold text-sm tracking-wide uppercase mb-3">How it works</p>
          <h2 className="text-3xl md:text-4xl font-bold text-ink mb-4">Simple, transparent, and honest</h2>
          <p className="text-muted max-w-2xl mx-auto">Designed for clarity. NutriGuard screens for dietary diversity risk and gives practical next steps - with clear limitations.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {steps.map((s, i) => (
            <div key={s.title} className="relative p-7 rounded-2xl border border-slate-100 bg-surface hover:border-brand-200 hover:shadow-lg hover:shadow-brand-900/5 transition group">
              <div className="w-12 h-12 rounded-xl bg-brand-100 text-brand-700 grid place-items-center mb-5 group-hover:bg-brand-600 group-hover:text-white transition">
                {s.icon}
              </div>
              <div className="text-xs font-bold text-brand-600 mb-2">STEP {i + 1}</div>
              <h3 className="text-xl font-semibold mb-2 text-ink">{s.title}</h3>
              <p className="text-muted leading-relaxed text-[15px]">{s.desc}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex gap-3">
          <svg className="shrink-0 mt-0.5 text-amber-600" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <p><span className="font-semibold">Clinical honesty:</span> NutriGuard AI is a screening tool, not a medical diagnosis. It does not replace a healthcare professional. If you have health concerns, please consult a qualified clinician.</p>
        </div>
      </div>
    </section>
  )
}
