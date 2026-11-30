import { Activity, ArrowRight, ShieldCheck } from 'lucide-react'

const columns = [
  {
    title: 'Platform',
    links: [
      ['Platform', '#platform'], ['How it works', '#method'], ['Data', '#data'], ['Food guide', '#foods'],
    ],
  },
  {
    title: 'Evidence',
    links: [
      ['Model card', '#evidence'], ['Test metrics', '#evidence'], ['FAQ', '#faq'], ['Sources', '#data'],
    ],
  },
  {
    title: 'Explore',
    links: [
      ['Open methodology', '#about'], ['NHANES 2005–06', '#data'], ['WHO · FAO', '#evidence'], ['UNICEF', '#evidence'],
    ],
  },
]

export default function Footer({ onNavigate, onStart }) {
  const handleLink = (e, href) => {
    if (!onNavigate) return
    e.preventDefault()
    onNavigate()
    window.setTimeout(() => document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 160)
  }

  return (
    <footer
      style={{ background: 'linear-gradient(160deg, #061219 0%, #0b1a22 45%, #0f3d3a 100%)' }}
      className="relative mx-3 mb-3 overflow-hidden rounded-[28px] text-slate-50 sm:mx-5 lg:mx-6"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_65%_at_90%_0%,rgba(20,184,166,0.18),transparent_70%)]" />

      <div className="relative mx-auto max-w-[1200px] px-6 pt-14 sm:px-10 sm:pt-20">
        <div className="grid gap-11 lg:grid-cols-[1.15fr_2fr] lg:gap-16">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              <img src="/logo.png" alt="" className="h-12 w-12 object-contain drop-shadow-[0_0_10px_rgba(94,234,212,.25)]" />
              <span className="font-sans text-[22px] font-medium tracking-tight text-slate-50">
                NutriGuard <span className="text-teal-300">AI</span>
              </span>
            </div>

            <p className="mt-5 text-[13.5px] leading-relaxed text-slate-50/65">
              Dietary-diversity and food-affordability risk screening. A transparent pipeline:
              questionnaire → validated API → explainable model → practical food guidance.
            </p>

            <button
              onClick={onStart}
              className="btn-sweep mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full border border-teal-300/35 bg-white/[0.05] px-5 py-2.5 text-[12.5px] font-medium text-slate-50 backdrop-blur-sm transition hover:border-teal-300/70 hover:bg-white/10"
            >
              Start a free screening <ArrowRight size={14} className="text-teal-300" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-9 sm:grid-cols-3">
            {columns.map((col) => (
              <nav key={col.title} aria-label={col.title}>
                <h4 className="mb-4 text-[10.5px] font-bold uppercase tracking-[0.16em] text-teal-300">{col.title}</h4>
                <ul className="space-y-2.5">
                  {col.links.map(([label, href]) => (
                    <li key={label}>
                      <a
                        href={href}
                        onClick={(e) => handleLink(e, href)}
                        className="group inline-flex cursor-pointer items-center gap-1.5 text-[13px] text-slate-50/75 transition hover:text-teal-300"
                      >
                        <span className="h-px w-0 bg-teal-300 transition-all duration-200 group-hover:w-2.5" />
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        {/* oversized gradient wordmark, like the reference footer */}
        <div className="mt-12 overflow-hidden border-t border-teal-300/15 pt-8">
          <div
            className="whitespace-nowrap text-center font-sans font-medium leading-[0.9] tracking-[-0.04em] text-transparent"
            style={{
              fontSize: 'clamp(34px, 9.5vw, 112px)',
              backgroundImage: 'linear-gradient(180deg, rgba(94,234,212,.55), rgba(20,184,166,.04))',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
            }}
          >
            NutriGuard AI
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-3 border-t border-teal-300/15 pt-6 text-[12px] text-slate-50/55 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 NutriGuard AI · Built by Umar Akhtar</span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={13} className="text-teal-300" /> Screening estimate, not a medical diagnosis.
          </span>
        </div>

        <p className="flex items-center gap-2 pb-8 pt-3 text-[11px] leading-relaxed text-slate-50/40">
          <Activity size={12} className="shrink-0 text-teal-300" />
          NutriGuard does not diagnose deficiencies, diseases or medical conditions. If you are concerned about your health, consult a qualified professional.
        </p>
      </div>
    </footer>
  )
}
