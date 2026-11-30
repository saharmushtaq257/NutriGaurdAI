import { useEffect, useState } from 'react'
import { Activity, Menu, X } from 'lucide-react'

const links = [
  { href: '#platform', label: 'Platform' },
  { href: '#method', label: 'How it works' },
  { href: '#evidence', label: 'Evidence' },
  { href: '#foods', label: 'Food guidance' },
  { href: '#faq', label: 'FAQ' },
]

export default function Nav({ onStart, onHome, solid = false }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const pinned = solid || scrolled

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${pinned ? 'border-b border-slate-200/80 bg-white/85 backdrop-blur-xl' : 'bg-transparent bg-white/60 backdrop-blur-sm'}`}>
      <div className="shell flex h-[70px] items-center justify-between">
        <button onClick={onHome} className="group flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-teal-500 to-mint-500 text-white shadow-sm shadow-teal-500/30">
            <Activity size={18} strokeWidth={2.4} />
          </span>
          <span className="text-left leading-none">
            <span className="block text-[16.5px] font-semibold tracking-tight text-ink-900">
              NutriGuard<span className="text-teal-600"> AI</span>
            </span>
            <span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.2em] text-slate-400">Nutrition risk screening</span>
          </span>
        </button>

        <nav className="hidden items-center gap-7 lg:flex">
          {(solid ? links.slice(0, 3) : links).map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={solid ? (e) => { e.preventDefault(); onHome() } : undefined}
              className="text-[13px] font-medium text-slate-500 transition-colors hover:text-ink-900"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] text-slate-500 xl:inline-flex">
            <span className="ticker-dot h-1.5 w-1.5 rounded-full bg-mint-500" />
            Screening estimate · not a diagnosis
          </span>
          <button onClick={onStart} className="hidden rounded-xl bg-ink-900 px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-ink-800 md:inline-flex">
            Start screening
          </button>
          <button onClick={() => setOpen((v) => !v)} className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-ink-800 lg:hidden">
            {open ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-6 py-4 lg:hidden">
          <div className="flex flex-col gap-1">
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50">
                {l.label}
              </a>
            ))}
            <button onClick={() => { setOpen(false); onStart() }} className="mt-2 rounded-lg bg-ink-900 px-3 py-2.5 text-sm font-semibold text-white">
              Start screening
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
