import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Pause, Play, Volume2, VolumeX } from 'lucide-react'

const captions = [
  ['01', 'Answer a few questions', 'Foods you eat, how often, and your meal pattern.'],
  ['02', 'See how the model thinks', 'Live API maps answers to NHANES features and estimates nutrient coverage.'],
  ['03', 'Get practical next steps', 'Risk band, nutrient-specific estimates and food-based ideas.'],
]

// Sahar's final walkthrough is hosted on Loom. A Loom *share* page is HTML, not
// a media file, so it must be embedded with /embed/ — a <video src> pointing at
// it would silently fail to play. Set to null to fall back to the local mp4.
const LOOM_EMBED = 'https://www.loom.com/embed/335bcc00a2c2417e8b9e1480a4be05df'

function timeLabel(s) {
  if (!Number.isFinite(s)) return '0:00'
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
}

export default function DemoVideo() {
  const videoRef = useRef(null)
  const barRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(21.2)

  useEffect(() => {
    const v = videoRef.current
    if (!v) return undefined
    v.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
  }, [])

  const toggle = () => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) v.play().catch(() => {})
    else v.pause()
  }

  const toggleMute = () => {
    const v = videoRef.current
    if (!v) return
    v.muted = !v.muted
    setMuted(v.muted)
  }

  const seek = (e) => {
    const v = videoRef.current
    const bar = barRef.current
    if (!v || !bar || !v.duration) return
    const rect = bar.getBoundingClientRect()
    v.currentTime = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)) * v.duration
  }

  const pct = duration ? Math.min(100, (current / duration) * 100) : 0
  const step = Math.min(6, Math.floor((current / (duration || 21.2)) * 6) + 1)

  return (
    <section id="demo" className="relative overflow-hidden bg-white py-20 sm:py-24">
      <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-[700px] -translate-x-1/2 rounded-full bg-mint-50/70 blur-[90px]" />

      <div className="shell relative">
        <div className="mx-auto max-w-2xl text-center">
          <div className="eyebrow">Product tour</div>
          <h2 className="mt-4 text-[30px] font-semibold leading-tight tracking-tight text-ink-900 sm:text-[40px]">
            Watch NutriGuard work, <span className="font-sans italic text-teal-700">end to end.</span>
          </h2>
          <p className="mt-3 text-[14px] leading-relaxed text-slate-500">
            A narrated, real walkthrough — from the first question to a clear, honest screening result.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-10 max-w-4xl rounded-[28px] border border-slate-200 bg-white p-2 shadow-[0_40px_90px_-50px_rgba(11,26,34,.55)]"
        >
          <div className="relative aspect-video overflow-hidden rounded-[22px] bg-ink-900">
            {LOOM_EMBED ? (
              <iframe
                src={LOOM_EMBED}
                title="NutriGuard AI product walkthrough"
                className="h-full w-full"
                allow="fullscreen; picture-in-picture"
                allowFullScreen
                loading="lazy"
              />
            ) : (
              <>
                <video
                  ref={videoRef}
                  src="/media/nutriguard-demo.mp4"
                  poster="/media/nutriguard-demo-poster.jpg"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  onClick={toggle}
                  onPlay={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 21.2)}
                  onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
                  className="h-full w-full cursor-pointer object-cover"
                  aria-label="NutriGuard AI product walkthrough"
                />

                {!playing && (
                  <button
                    onClick={toggle}
                    aria-label="Play demo video"
                    className="absolute inset-0 grid cursor-pointer place-items-center bg-ink-900/25 transition hover:bg-ink-900/35"
                  >
                    <span className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-teal-700 to-teal-600 text-white shadow-2xl transition-transform hover:scale-105">
                      <Play size={24} fill="currentColor" className="ml-0.5" />
                    </span>
                  </button>
                )}

                {/* custom control bar */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-950/95 via-ink-950/65 to-transparent px-3 pb-3 pt-10 sm:px-4 sm:pb-4">
                  <div className="pointer-events-auto flex items-center gap-2.5 sm:gap-3">
                    <button
                      onClick={toggle}
                      aria-label={playing ? 'Pause demo video' : 'Play demo video'}
                      className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full border border-teal-300/35 bg-ink-900/70 text-teal-200 backdrop-blur-md transition hover:bg-ink-900"
                    >
                      {playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
                    </button>

                    <span className="hidden shrink-0 text-[10px] font-semibold uppercase tracking-[0.14em] text-teal-200/80 sm:inline">
                      Step {step} / 6
                    </span>

                    <div
                      ref={barRef}
                      onClick={seek}
                      className="h-1.5 flex-1 cursor-pointer rounded-full bg-slate-300/30"
                      role="slider"
                      aria-label="Demo progress"
                      aria-valuenow={Math.round(pct)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      tabIndex={0}
                    >
                      <div className="relative h-full rounded-full bg-gradient-to-r from-teal-400 to-mint-400" style={{ width: `${pct}%` }}>
                        <span className="absolute -right-1 -top-[3px] h-3 w-3 rounded-full bg-mint-400 shadow" />
                      </div>
                    </div>

                    <span className="shrink-0 text-[10.5px] tabular-nums text-slate-50/65">
                      {timeLabel(current)} / {timeLabel(duration)}
                    </span>

                    <button
                      onClick={toggleMute}
                      aria-label={muted ? 'Unmute demo' : 'Mute demo'}
                      className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full text-slate-50/70 transition hover:text-teal-200"
                    >
                      {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                    </button>
                  </div>
                </div>
              </>
            )}

            <div className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-2 rounded-full border border-teal-300/25 bg-ink-900/70 px-3 py-1.5 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-teal-200 backdrop-blur-md sm:left-4 sm:top-4">
              <span className="ticker-dot h-1.5 w-1.5 rounded-full bg-mint-400" />
              Live product walkthrough
            </div>
          </div>
        </motion.div>

        <div className="mx-auto mt-6 grid max-w-4xl gap-3 sm:grid-cols-3">
          {captions.map(([n, title, text], i) => (
            <motion.div
              key={n}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-3.5"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-teal-50 text-[11px] font-bold text-teal-700">{n}</span>
              <div>
                <div className="text-[12.5px] font-semibold text-ink-900">{title}</div>
                <div className="mt-0.5 text-[11px] leading-snug text-slate-500">{text}</div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-6 text-center">
          <a href="#method" className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-teal-700 transition hover:text-teal-900">
            Read the full method <ArrowRight size={13} />
          </a>
        </div>
      </div>
    </section>
  )
}
