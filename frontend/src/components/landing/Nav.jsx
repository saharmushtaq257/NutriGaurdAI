import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Activity, ArrowRight, ExternalLink, Menu, ShieldCheck, X } from 'lucide-react'

const links = [
  { href: '#platform', label: 'Platform' },
  { href: '#method', label: 'How it works' },
  { href: '#data', label: 'Data' },
  { href: '#evidence', label: 'Evidence' },
  { href: '#foods', label: 'Food guide' },
  { href: '#faq', label: 'FAQ' },
]

export default function Nav({ onStart, onHome, solid = false }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [progress, setProgress] = useState(0)
  const [active, setActive] = useState('')

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setScrolled(window.scrollY > 8)
      setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  useEffect(() => {
    if (solid) return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (hit) setActive(`#${hit.target.id}`)
      },
      { rootMargin: '-24% 0px -64% 0px', threshold: [0, 0.1, 0.5] },
    )
    links.forEach(({ href }) => {
      const el = document.getElementById(href.slice(1))
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [solid])

  const goSection = (e, href) => {
    if (!solid) return
    e.preventDefault()
    setOpen(false)
    onHome()
    window.setTimeout(() => document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 140)
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ${
        scrolled || solid
          ? 'border-slate-200/90 bg-white/92 shadow-[0_6px_24px_-20px_rgba(11,26,34,.5)] backdrop-blur-xl'
          : 'border-transparent bg-white/70 backdrop-blur-md'
      }`}
    >
      <div className="shell flex h-[72px] items-center justify-between gap-4">
        <div className="group flex shrink-0 items-center gap-2.5">
          <button onClick={onHome} className="flex cursor-pointer items-center gap-3 rounded-lg" aria-label="NutriGuard AI home">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-teal-500 to-mint-500 text-white shadow-sm shadow-teal-500/30 transition duration-300 group-hover:-rotate-6 group-hover:shadow-md group-hover:shadow-teal-500/40">
              <Activity size={18} strokeWidth={2.4} />
            </span>
            <span className="text-left leading-none">
              <span className="block text-[16px] font-semibold tracking-tight text-ink-900 transition-colors group-hover:text-teal-700">
                NutriGuard<span className="text-teal-600"> AI</span>
              </span>
              <span className="mt-1 block text-[9.5px] font-medium uppercase tracking-[0.2em] text-slate-400">Risk screening</span>
            </span>
          </button>

          {/* credit link revealed on logo hover / keyboard focus */}
          <a
            href="https://mfarhanbhai.com"
            target="_blank"
            rel="noopener noreferrer"
            title="Visit mfarhanbhai.com"
            className="ml-1 hidden cursor-pointer items-center gap-1 rounded-full border border-teal-200 bg-teal-50/80 px-2.5 py-1 text-[10px] font-medium text-teal-700 opacity-0 transition-all duration-300 hover:border-teal-400 hover:bg-teal-100 hover:underline focus-visible:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 sm:inline-flex"
          >
            by mfarhanbhai.com <ExternalLink size={10} />
          </a>
        </div>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
          {(solid ? links.slice(0, 3) : links).map((l) => {
            const isActive = active === l.href
            return (
              <a
                key={l.href}
                href={l.href}
                onClick={(e) => goSection(e, l.href)}
                className={`relative cursor-pointer py-2 text-[12.5px] font-medium transition-colors ${isActive ? 'text-teal-700' : 'text-slate-500 hover:text-ink-900'}`}
              >
                {l.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-teal-500"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
              </a>
            )
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <span className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[10.5px] text-slate-500 xl:inline-flex">
            <span className="ticker-dot h-1.5 w-1.5 rounded-full bg-mint-500" />
            Screening estimate · not a diagnosis
          </span>
          <button
            onClick={onStart}
            className="btn-sweep hidden cursor-pointer items-center gap-2 rounded-xl bg-ink-900 px-4 py-2.5 text-[12.5px] font-semibold text-white transition hover:bg-ink-800 sm:inline-flex"
          >
            Start screening
            <ArrowRight size={14} />
          </button>
          <button
            onClick={() => setOpen((v) => !v)}
            className="grid h-9 w-9 cursor-pointer place-items-center rounded-lg border border-slate-200 bg-white text-ink-800 transition hover:border-teal-300 lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>

      {/* scroll progress */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px]">
        <div className="h-full bg-gradient-to-r from-teal-500 via-teal-400 to-mint-500 transition-[width] duration-150" style={{ width: `${progress}%` }} />
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-slate-200 bg-white lg:hidden"
          >
            <div className="shell flex flex-col gap-1 py-4">
              {links.map((l, i) => (
                <motion.a
                  key={l.href}
                  href={l.href}
                  onClick={(e) => { goSection(e, l.href); setOpen(false) }}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.035 }}
                  className={`cursor-pointer rounded-lg px-3 py-2.5 text-[13px] font-medium transition ${active === l.href ? 'bg-teal-50 text-teal-700' : 'text-slate-600 hover:bg-slate-50'}`}
                >
                  {l.label}
                </motion.a>
              ))}
              <button
                onClick={() => { setOpen(false); onStart() }}
                className="btn-sweep mt-2 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-ink-900 px-4 py-3 text-[13px] font-semibold text-white"
              >
                Start screening <ArrowRight size={15} />
              </button>
              <div className="mt-2 flex items-center justify-center gap-1.5 text-[10px] text-slate-400">
                <ShieldCheck size={12} className="text-teal-600" /> Screening estimate, not a diagnosis
              </div>
              <a
                href="https://mfarhanbhai.com"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex cursor-pointer items-center justify-center gap-1.5 self-center rounded-full px-2 py-1 text-[10px] font-medium text-teal-700 underline-offset-2 transition hover:underline"
              >
                Built by mfarhanbhai.com <ExternalLink size={10} />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
