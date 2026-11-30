import { Activity, ArrowUp, Database, ExternalLink, Lock, ShieldCheck } from 'lucide-react'

const columns = [
  {
    title: 'Product',
    links: [
      ['Platform', '#platform'], ['How it works', '#method'], ['Data', '#data'],
      ['Food guide', '#foods'],
    ],
  },
  {
    title: 'Evidence',
    links: [
      ['Model card', '#evidence'], ['Test metrics', '#evidence'], ['FAQ', '#faq'],
    ],
  },
  {
    title: 'Sources',
    links: [
      ['CDC / NHANES', '#data'], ['WHO · FAO', '#evidence'], ['UNICEF', '#evidence'],
      ['WDDS · HFIAS', '#data'],
    ],
  },
  {
    title: 'Stack',
    links: [
      ['React · Tailwind', '#about'], ['FastAPI', '#about'], ['Scikit-learn', '#evidence'],
      ['Open methodology', '#about'],
    ],
  },
]

const badges = [
  { icon: Database, text: 'NHANES 2005–06' },
  { icon: ShieldCheck, text: 'Metrics published' },
  { icon: Lock, text: 'No account needed' },
]

export default function Footer({ onNavigate }) {
  const handleLink = (e, href) => {
    if (!onNavigate) return
    e.preventDefault()
    onNavigate()
    window.setTimeout(() => document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 160)
  }

  return (
    <footer className="relative border-t border-slate-200 bg-white">
      <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-teal-600 via-teal-400 to-mint-400" />

      <div className="shell py-12 sm:py-14">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_2fr] lg:gap-16">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-teal-500 to-mint-500 text-white shadow-sm shadow-teal-500/25">
                <Activity size={17} strokeWidth={2.5} />
              </span>
              <span className="text-[16px] font-semibold tracking-tight text-ink-900">NutriGuard<span className="text-teal-600"> AI</span></span>
            </div>

            <p className="mt-4 text-[12.5px] leading-relaxed text-slate-500">
              Dietary-diversity and food-affordability risk screening. A transparent pipeline:
              questionnaire → validated API → explainable model → practical food guidance.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {badges.map((b) => (
                <span key={b.text} className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-medium text-slate-600">
                  <b.icon size={11} className="text-teal-600" /> {b.text}
                </span>
              ))}
            </div>

            <a
              href="https://mfarhanbhai.com"
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg text-[11.5px] font-medium text-slate-500 transition hover:text-teal-700"
            >
              <span className="grid h-6 w-6 place-items-center rounded-md bg-teal-50 text-teal-600 transition group-hover:bg-teal-100">
                <ExternalLink size={12} />
              </span>
              <span className="underline decoration-teal-300 decoration-1 underline-offset-4 transition group-hover:decoration-teal-600">
                Built by mfarhanbhai.com
              </span>
            </a>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-7 sm:grid-cols-4">
            {columns.map((col) => (
              <div key={col.title}>
                <div className="text-[10px] font-bold uppercase tracking-[0.17em] text-slate-400">{col.title}</div>
                <div className="mt-3.5 space-y-2.5">
                  {col.links.map(([label, href]) => (
                    <a
                      key={label}
                      href={href}
                      onClick={(e) => handleLink(e, href)}
                      className="group inline-flex cursor-pointer items-center gap-1.5 text-[12px] text-slate-600 transition hover:text-teal-700"
                    >
                      <span className="h-px w-0 bg-teal-500 transition-all duration-200 group-hover:w-2.5" />
                      {label}
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-11 flex flex-col gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10.5px] text-slate-400">
            <span>© 2026 NutriGuard AI</span>
            <span className="hidden h-3 w-px bg-slate-200 sm:block" />
            <span>Educational screening tool · Built by Umar Akhtar</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[10.5px]">
            <a
              href="#top"
              onClick={(e) => {
                if (!document.getElementById('top')) e.preventDefault()
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-slate-500 transition hover:text-teal-700"
            >
              Back to top <ArrowUp size={12} />
            </a>
            <span className="text-slate-500">
              <span className="font-semibold text-ink-800">Not a medical diagnosis.</span> Consult a professional.
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
