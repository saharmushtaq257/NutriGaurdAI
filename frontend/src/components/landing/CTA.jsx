import { ArrowRight, CheckCircle2 } from 'lucide-react'
import Reveal from './Reveal'

const points = ['No account needed', 'About 3 minutes', 'Screening estimate, not a diagnosis']

export default function CTA({ onStart }) {
  return (
    <section id="about" className="relative bg-white pb-20 pt-4 sm:pb-24">
      <div className="shell">
        <Reveal>
          <div className="relative overflow-hidden rounded-[1.75rem] border border-teal-100 bg-gradient-to-br from-teal-50 via-white to-mint-50 p-7 sm:p-11">
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-teal-200/40 blur-[80px]" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-60 w-60 rounded-full bg-mint-200/40 blur-[80px]" />
            <div className="pointer-events-none absolute inset-0 dot-grid opacity-40" />

            <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
              <div className="max-w-xl">
                <p className="eyebrow">Try it now</p>
                <h2 className="mt-3 text-[1.85rem] font-semibold leading-[1.14] tracking-[-0.02em] text-ink-900 sm:text-[2.25rem]">
                  Check eight nutrients in under three minutes.
                </h2>
                <p className="mt-3 text-[13.5px] leading-relaxed text-slate-600">
                  Free, private, and explainable. Answer how often you eat everyday foods and get a risk estimate for
                  iron, folate, B12, vitamin D, vitamin C, vitamin A, B6 and calcium — plus the foods behind it and a
                  clear reminder that this is not a medical diagnosis.
                </p>
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
                  {points.map((p) => (
                    <span key={p} className="inline-flex items-center gap-1.5 text-[11.5px] text-slate-500">
                      <CheckCircle2 size={13} className="text-mint-500" /> {p}
                    </span>
                  ))}
                </div>
              </div>
              <button
                onClick={onStart}
                className="btn-sweep group inline-flex shrink-0 items-center gap-2 rounded-xl bg-ink-950 px-7 py-4 text-[14px] font-semibold text-white shadow-lg shadow-ink-950/25 transition hover:bg-ink-900"
              >
                Start screening
                <ArrowRight size={17} className="transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
