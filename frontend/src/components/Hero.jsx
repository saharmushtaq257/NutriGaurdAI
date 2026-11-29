export default function Hero({ onStart }) {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 hero-grid opacity-60"></div>
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-brand-200/40 rounded-full blur-3xl"></div>
      <div className="absolute top-40 -left-20 w-72 h-72 bg-teal-100/50 rounded-full blur-3xl"></div>

      <div className="relative max-w-6xl mx-auto px-6 py-16 md:py-24 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <div className="inline-flex items-center gap-2 bg-white/80 border border-brand-100 text-brand-800 px-4 py-2 rounded-full text-sm font-medium mb-6 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            AI-powered nutrition risk screening
          </div>
          <h1 className="text-4xl md:text-6xl font-bold leading-[1.08] tracking-tight text-ink">
            Spot dietary risk <span className="text-brand-600">before it grows.</span>
          </h1>
          <p className="mt-6 text-lg text-muted max-w-xl leading-relaxed">
            NutriGuard AI helps identify potential nutritional risk in people who may appear healthy but have low dietary diversity or food affordability challenges.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <button onClick={onStart} className="bg-brand-600 text-white px-7 py-3.5 rounded-xl font-semibold hover:bg-brand-700 transition shadow-lg shadow-brand-600/25">
              Start Free Screening
            </button>
            <a href="#how-it-works" className="px-7 py-3.5 rounded-xl font-semibold text-brand-800 bg-white border border-brand-100 hover:border-brand-300 transition">
              See how it works
            </a>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted">
            <div className="flex items-center gap-2"><ShieldIcon /> Screening, not diagnosis</div>
            <div className="flex items-center gap-2"><ClockIcon /> Takes ~3 minutes</div>
            <div className="flex items-center gap-2"><LeafIcon /> Affordable recommendations</div>
          </div>
        </div>

        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-100/50 to-teal-50/30 rounded-[2rem] rotate-3 scale-105"></div>
          <div className="relative glass rounded-[2rem] p-6 md:p-8 shadow-2xl shadow-brand-900/5">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="text-xs text-muted uppercase tracking-wider font-semibold">Preview</div>
                <div className="font-semibold text-ink">Screening Result</div>
              </div>
              <span className="bg-amber-100 text-amber-800 text-xs font-semibold px-3 py-1.5 rounded-full">Moderate Risk</span>
            </div>

            {/* 3D-style human visualization */}
            <div className="relative bg-gradient-to-b from-brand-50 to-white rounded-2xl p-6 mb-5 border border-brand-100/60 overflow-hidden">
              <div className="absolute top-4 right-4 text-[10px] text-muted bg-white/80 px-2 py-1 rounded-md border">Abstract visualization</div>
              <div className="flex justify-center">
                <svg viewBox="0 0 200 280" className="w-48 h-64 floaty" aria-label="Human wellness visualization">
                  <defs>
                    <linearGradient id="bodyGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#22b3b4" />
                      <stop offset="100%" stopColor="#187276" />
                    </linearGradient>
                    <linearGradient id="glowGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#7de2df" stopOpacity="0.6" />
                      <stop offset="100%" stopColor="#22b3b4" stopOpacity="0.1" />
                    </linearGradient>
                    <filter id="glow"><feGaussianBlur stdDeviation="4" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                  </defs>
                  {/* glow */}
                  <ellipse cx="100" cy="140" rx="70" ry="110" fill="url(#glowGrad)" />
                  {/* body */}
                  <circle cx="100" cy="45" r="28" fill="url(#bodyGrad)" filter="url(#glow)" />
                  <path d="M60 85 C60 75 75 70 100 70 C125 70 140 75 140 85 L145 150 C145 160 138 168 128 170 L120 175 L118 240 C118 248 112 255 105 255 L95 255 C88 255 82 248 82 240 L80 175 L72 170 C62 168 55 160 55 150 Z" fill="url(#bodyGrad)" filter="url(#glow)" />
                  {/* pulse rings */}
                  <circle cx="100" cy="120" r="22" fill="none" stroke="#7de2df" strokeWidth="2" opacity="0.7" />
                  <circle cx="100" cy="120" r="32" fill="none" stroke="#7de2df" strokeWidth="1.5" opacity="0.35" />
                  {/* heart/nutrition icon */}
                  <path d="M100 128 C100 128 88 118 88 112 C88 107 92 104 96 104 C98 104 100 106 100 106 C100 106 102 104 104 104 C108 104 112 107 112 112 C112 118 100 128 100 128Z" fill="white" opacity="0.95"/>
                </svg>
              </div>
              <div className="flex justify-center gap-3 mt-2">
                <span className="text-[11px] bg-white border border-brand-100 text-brand-800 px-2.5 py-1 rounded-full">Dietary diversity</span>
                <span className="text-[11px] bg-white border border-amber-100 text-amber-800 px-2.5 py-1 rounded-full">Affordability</span>
              </div>
            </div>

            <div className="space-y-3">
              <FactorBar label="Food group diversity" value={55} color="bg-amber-400" />
              <FactorBar label="Protein variety" value={40} color="bg-orange-400" />
              <FactorBar label="Food affordability" value={62} color="bg-brand-400" />
            </div>
          </div>

          <div className="absolute -bottom-4 -left-4 glass rounded-2xl p-4 shadow-lg floaty-delay hidden md:block">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 grid place-items-center">
                <LeafIcon />
              </div>
              <div>
                <div className="text-xs text-muted">Recommendation</div>
                <div className="text-sm font-semibold">Affordable protein swaps</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function FactorBar({ label, value, color }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1"><span className="text-muted">{label}</span><span className="font-medium text-ink">{value}%</span></div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden"><div className={`h-full ${color} rounded-full`} style={{ width: `${value}%` }}></div></div>
    </div>
  )
}

function ShieldIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand-600"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
}
function ClockIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand-600"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
}
function LeafIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand-600"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>
}
