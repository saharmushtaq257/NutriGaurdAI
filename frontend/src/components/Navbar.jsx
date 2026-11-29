export default function Navbar({ onStart, onHome }) {
  return (
    <nav className="sticky top-0 z-50 glass">
      <div className="max-w-6xl mx-auto px-6 h-18 py-4 flex items-center justify-between">
        <button onClick={onHome} className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-brand-600 text-white grid place-items-center font-bold shadow-md shadow-brand-600/25 group-hover:bg-brand-700 transition">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          </div>
          <div className="text-left">
            <div className="font-bold text-lg leading-none text-ink">NutriGuard <span className="text-brand-600">AI</span></div>
            <div className="text-[11px] text-muted tracking-wide">Dietary Risk Screening</div>
          </div>
        </button>
        <div className="hidden md:flex items-center gap-7 text-sm text-muted">
          <a href="#how-it-works" onClick={onHome} className="hover:text-brand-700 transition">How it works</a>
          <span className="flex items-center gap-1.5 text-xs bg-amber-50 text-amber-800 px-3 py-1.5 rounded-full border border-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            Screening only, not diagnosis
          </span>
        </div>
        <button onClick={onStart} className="bg-brand-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-brand-700 transition shadow-md shadow-brand-600/20">
          Start Screening
        </button>
      </div>
    </nav>
  )
}
