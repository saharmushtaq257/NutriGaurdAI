import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Menu, ShieldCheck, X } from 'lucide-react'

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
          {/* floating dark pill */}
          <div
            className={`grid h-[60px] grid-cols-[1fr_auto] items-center gap-3 rounded-full border px-3 transition-all duration-500 sm:px-5 lg:grid-cols-[1fr_auto_1fr] lg:gap-5 ${
              scrolled || solid
                ? 'border-[#d9c48a]/25 bg-[#0b2c20]/92 shadow-[0_20px_45px_-24px_rgba(5,25,18,.85)] backdrop-blur-2xl'
                : 'border-[#d9c48a]/15 bg-[#0b2c20]/65 shadow-[0_14px_36px_-24px_rgba(5,25,18,.7)] backdrop-blur-xl'
            }`}
          >
            <button onClick={onHome} className="group flex cursor-pointer items-center gap-2.5" aria-label="NutriGuard AI home">
              <img src="/brand/nutriguard-logo-light.svg" alt="" className="h-8 w-8 transition-transform duration-300 group-hover:-rotate-6" />
              <span className="text-left leading-none">
                <span className="block whitespace-nowrap font-serif text-[18px] font-medium tracking-tight text-[#f3ecdc] transition-colors group-hover:text-[#e8d5a3]">
                  NutriGuard <span className="text-[#d9c48a]">AI</span>
                </span>
                <span className="mt-1 hidden text-[8.5px] font-semibold uppercase tracking-[0.2em] text-[#f3ecdc]/45 sm:block">Risk screening</span>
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
                        ? 'bg-[#d9c48a]/12 text-[#e8d5a3]'
                        : 'text-[#f3ecdc]/75 hover:bg-white/[0.06] hover:text-[#f3ecdc]'
                    }`}
                  >
                    {l.label}
                  </a>
                )
              })}
            </nav>

            <div className="hidden items-center justify-end gap-4 lg:flex">
              <span className="hidden items-center gap-1.5 text-[11px] text-[#f3ecdc]/55 xl:inline-flex">
                <span className="ticker-dot h-1.5 w-1.5 rounded-full bg-[#d9c48a]" /> Screening, not diagnosis
              </span>
              <button
                onClick={onStart}
                className="btn-sweep group inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-br from-[#e8d5a3] to-[#c9a860] px-5 py-2.5 text-[13px] font-semibold text-[#0b2c20] shadow-[0_12px_26px_-12px_rgba(185,148,79,.85)] transition hover:-translate-y-0.5"
              >
                Start screening
                <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-0.5" />
              </button>
            </div>

            <button
              onClick={() => setOpen((v) => !v)}
              className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border border-[#d9c48a]/20 bg-white/[0.05] text-[#f3ecdc] transition hover:bg-white/10 lg:hidden"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>

            {/* slim scroll progress */}
            <div className="pointer-events-none absolute inset-x-6 bottom-[3px] h-[2px] rounded-full bg-white/[0.06]">
              <div className="h-full rounded-full bg-gradient-to-r from-[#d9c48a] to-[#e8d5a3] transition-[width] duration-150" style={{ width: `${progress}%` }} />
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
                className="absolute inset-x-0 top-[calc(100%+10px)] rounded-2xl border border-[#d9c48a]/20 bg-[#0b2c20]/95 p-3 shadow-[0_30px_60px_-30px_rgba(5,25,18,.9)] backdrop-blur-2xl lg:hidden"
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
                        active === l.href ? 'bg-[#d9c48a]/12 text-[#e8d5a3]' : 'text-[#f3ecdc]/80 hover:bg-white/[0.06]'
                      }`}
                    >
                      {l.label}
                    </motion.a>
                  ))}
                  <button
                    onClick={() => { setOpen(false); onStart() }}
                    className="btn-sweep mt-2 inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-br from-[#e8d5a3] to-[#c9a860] px-4 py-3 text-[13px] font-semibold text-[#0b2c20]"
                  >
                    Start screening <ArrowRight size={15} />
                  </button>
                  <div className="mt-2 flex items-center justify-center gap-1.5 text-[10px] text-[#f3ecdc]/50">
                    <ShieldCheck size={12} className="text-[#d9c48a]" /> Screening estimate, not a diagnosis
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}
