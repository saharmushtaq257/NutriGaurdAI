import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Menu, X } from 'lucide-react'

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
  const [tucked, setTucked] = useState(false)
  const [open, setOpen] = useState(false)
  const [progress, setProgress] = useState(0)
  const [active, setActive] = useState('')
  const lastY = useRef(0)

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      setScrolled(y > 8)
      setProgress(max > 0 ? Math.min(100, (y / max) * 100) : 0)

      // hide while scrolling down, reveal on the way up (like the reference header)
      if (!open && !solid) {
        if (y > 220 && y > lastY.current + 5) setTucked(true)
        else if (y < lastY.current - 5) setTucked(false)
      } else {
        setTucked((t) => (t ? false : t))
      }
      lastY.current = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [open, solid])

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
    window.setTimeout(() => document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 160)
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        tucked ? '-translate-y-[170%] opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
      }`}
    >
      <div className="mx-auto max-w-[1120px] px-3 sm:px-5 lg:px-6">
        <div className="relative mt-3">
          {/* floating white pill */}
          <div
            style={{
              background: scrolled || solid
                ? 'linear-gradient(110deg, rgba(255,255,255,.97), rgba(240,253,250,.95))'
                : 'linear-gradient(110deg, rgba(255,255,255,.94), rgba(240,253,250,.9))',
            }}
            className={`grid h-[60px] grid-cols-[1fr_auto] items-center gap-3 rounded-full border px-3 transition-all duration-500 sm:px-5 lg:grid-cols-[1fr_auto_1fr] lg:gap-5 ${
              scrolled || solid
                ? 'border-teal-200/70 shadow-[0_20px_45px_-24px_rgba(6,18,25,.22)] backdrop-blur-2xl'
                : 'border-teal-200/50 shadow-[0_14px_36px_-24px_rgba(6,18,25,.18)] backdrop-blur-xl'
            }`}
          >
            <button onClick={onHome} className="group flex cursor-pointer items-center gap-2.5" aria-label="NutriGuard AI home">
              <img src="/logo.png" alt="" className="h-9 w-9 object-contain transition-transform duration-300 group-hover:-rotate-6" />
              <span className="text-left leading-none">
                <span className="block whitespace-nowrap font-sans text-[18px] font-medium tracking-tight text-ink-900 transition-colors group-hover:text-teal-700">
                  NutriGuard <span className="text-teal-600">AI</span>
                </span>
                <span className="mt-1 hidden text-[8.5px] font-semibold uppercase tracking-[0.2em] text-slate-500 sm:block">Risk screening</span>
              </span>
            </button>

            <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
              {(solid ? links.slice(0, 3) : links).map((l) => {
                const isActive = active === l.href
                return (
                  <a
                    key={l.href}
                    href={l.href}
                    onClick={(e) => goSection(e, l.href)}
                    className={`relative cursor-pointer rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-teal-50 text-teal-700'
                        : 'text-slate-600 hover:bg-teal-50/70 hover:text-teal-700'
                    }`}
                  >
                    {l.label}
                  </a>
                )
              })}
            </nav>

            <div className="hidden items-center justify-end lg:flex">
              <button
                onClick={onStart}
                className="group inline-flex cursor-pointer items-center gap-3 self-center rounded-xl bg-gradient-to-br from-teal-600 to-teal-500 px-5 py-2.5 text-[13px] font-semibold leading-none text-white shadow-[0_10px_22px_-12px_rgba(13,148,136,.85)] transition hover:-translate-y-0.5 hover:from-teal-700 hover:to-teal-600"
              >
                <span className="whitespace-nowrap">Start screening</span>
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-white/15 transition-colors group-hover:bg-white/25">
                  <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-0.5" />
                </span>
              </button>
            </div>

            <button
              onClick={() => setOpen((v) => !v)}
              className="grid h-10 w-10 cursor-pointer place-items-center rounded-xl border border-teal-200/70 bg-teal-50/60 text-teal-700 transition hover:bg-teal-100 lg:hidden"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>

            {/* slim scroll progress */}
            <div className="pointer-events-none absolute inset-x-6 bottom-[3px] h-[2px] rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-gradient-to-r from-teal-500 to-mint-500 transition-[width] duration-150" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                key="mobile-menu"
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.98 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-x-0 top-[calc(100%+10px)] rounded-2xl border border-teal-200/70 bg-white/97 p-3 shadow-[0_30px_60px_-30px_rgba(6,18,25,.25)] backdrop-blur-2xl lg:hidden"
              >
                <div className="flex flex-col gap-0.5">
                  {links.map((l, i) => (
                    <motion.a
                      key={l.href}
                      href={l.href}
                      onClick={(e) => { goSection(e, l.href); setOpen(false) }}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.035 }}
                      className={`cursor-pointer rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition ${
                        active === l.href ? 'bg-teal-50 text-teal-700' : 'text-slate-600 hover:bg-teal-50/70 hover:text-teal-700'
                      }`}
                    >
                      {l.label}
                    </motion.a>
                  ))}
                  <button
                    onClick={() => { setOpen(false); onStart() }}
                    className="mt-2 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-teal-600 to-teal-500 px-4 py-2.5 text-[13px] font-semibold text-white shadow-[0_10px_22px_-12px_rgba(13,148,136,.85)]"
                  >
                    <span>Start screening</span> <ArrowRight size={15} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}
