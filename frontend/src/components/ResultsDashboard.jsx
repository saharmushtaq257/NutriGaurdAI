const RISK_STYLES = {
  Low: { badge: 'bg-emerald-100 text-emerald-800 border-emerald-200', ring: 'text-emerald-500', bar: 'bg-emerald-500', panel: 'bg-emerald-50 border-emerald-200' },
  Moderate: { badge: 'bg-amber-100 text-amber-800 border-amber-200', ring: 'text-amber-500', bar: 'bg-amber-500', panel: 'bg-amber-50 border-amber-200' },
  High: { badge: 'bg-red-100 text-red-800 border-red-200', ring: 'text-red-500', bar: 'bg-red-500', panel: 'bg-red-50 border-red-200' },
}

export default function ResultsDashboard({ result, answers, onRestart, onHome }) {
  const s = RISK_STYLES[result.riskLevel] || RISK_STYLES.Moderate
  const circumference = 2 * Math.PI * 52
  const offset = circumference - (result.score / 100) * circumference

  return (
    <div className="min-h-[calc(100vh-73px)] bg-surface py-10 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
          <div>
            <button onClick={onHome} className="text-sm text-muted hover:text-brand-700 mb-3 inline-flex items-center gap-1">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg> Home
            </button>
            <h1 className="text-3xl md:text-4xl font-bold text-ink">Your Screening Result</h1>
            <p className="text-muted mt-2">Based on your questionnaire responses. This is a screening estimate, not a diagnosis.</p>
          </div>
          <button onClick={onRestart} className="bg-brand-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-brand-700 transition">Retake Screening</button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Score card */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 md:p-8 lg:col-span-1">
            <div className="text-sm font-semibold text-muted uppercase tracking-wider mb-4">Risk Level</div>
            <div className="flex flex-col items-center">
              <div className="relative w-36 h-36 mb-4">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="#e2e8f0" strokeWidth="10" />
                  <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round"
                    className={s.ring} strokeDasharray={circumference} strokeDashoffset={offset} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-3xl font-bold text-ink">{result.score}</div>
                  <div className="text-xs text-muted">/ 100</div>
                </div>
              </div>
              <span className={`px-4 py-1.5 rounded-full border text-sm font-semibold ${s.badge}`}>{result.riskLevel} Risk</span>
              <p className="text-sm text-muted text-center mt-4 leading-relaxed">
                {result.riskLevel === 'Low' && 'Your responses suggest lower dietary diversity risk. Keep maintaining variety and affordability.'}
                {result.riskLevel === 'Moderate' && 'Your responses suggest some dietary diversity or affordability risk factors. Small changes can help.'}
                {result.riskLevel === 'High' && 'Your responses suggest higher dietary diversity or affordability risk. Consider the recommendations below and seek professional guidance if needed.'}
              </p>
            </div>
            <div className={`mt-6 p-4 rounded-xl border text-xs leading-relaxed ${s.panel}`}>
              <strong>Note:</strong> Score is a screening indicator based on questionnaire responses. Model: {result.modelInfo?.type}.
            </div>
          </div>

          {/* Factors */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 md:p-8 lg:col-span-2">
            <div className="flex items-center justify-between mb-5">
              <div>
                <div className="text-sm font-semibold text-muted uppercase tracking-wider">Contributing Factors</div>
                <h2 className="text-xl font-semibold text-ink mt-1">Why this result?</h2>
              </div>
            </div>
            <div className="space-y-3">
              {result.factors.map((f) => (
                <div key={f.name} className="flex gap-4 p-4 rounded-xl border border-slate-100 bg-slate-50/50">
                  <div className={`mt-0.5 w-2.5 h-2.5 rounded-full shrink-0 ${f.severity === 'high' ? 'bg-red-400' : f.severity === 'medium' ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-ink text-sm">{f.name}</span>
                      <span className={`text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full ${f.severity === 'high' ? 'bg-red-100 text-red-700' : f.severity === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>{f.severity}</span>
                    </div>
                    <p className="text-sm text-muted mt-1 leading-relaxed">{f.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recommendations */}
        <div className="mt-6 bg-white rounded-3xl border border-slate-100 shadow-sm p-6 md:p-8">
          <div className="text-sm font-semibold text-muted uppercase tracking-wider">Recommendations</div>
          <h2 className="text-xl font-semibold text-ink mt-1 mb-5">Affordable, practical next steps</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {result.recommendations.map((r) => (
              <div key={r.title} className="p-5 rounded-2xl border border-brand-100 bg-brand-50/30">
                <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-brand-700 bg-brand-100 px-2.5 py-1 rounded-full mb-3">{r.tag}</span>
                <h3 className="font-semibold text-ink mb-1">{r.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{r.text}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted mt-5">Recommendations are general and evidence-informed. For personalized medical or dietary advice, consult a qualified professional.</p>
        </div>

        {/* Disclaimer */}
        <div className="mt-6 p-5 rounded-2xl bg-slate-900 text-slate-100 text-sm flex gap-3">
          <svg className="shrink-0 mt-0.5 text-amber-400" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          <div>
            <p className="font-semibold text-white mb-1">Important Disclaimer</p>
            <p className="text-slate-300 leading-relaxed">{result.disclaimer} NutriGuard does not diagnose deficiencies, diseases, or medical conditions. If you are concerned about your health, seek advice from a healthcare professional.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
