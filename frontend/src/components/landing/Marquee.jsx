const items = [
  'NHANES 2005–08',
  'CDC / NCHS',
  'Estimated Average Requirement',
  'Two 24-hour recalls',
  'FAO nutrition guidance',
  'WHO reference intakes',
  'Scikit-learn',
  'FastAPI',
  'Explainable ML',
  '8 nutrient models',
]

export default function Marquee() {
  const track = [...items, ...items]
  return (
    <div className="relative overflow-hidden border-y border-slate-200 bg-white py-3.5">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-white to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-white to-transparent" />
      <div className="flex w-max marquee-track">
        {track.map((t, i) => (
          <div key={`${t}-${i}`} className="flex items-center gap-5 px-5">
            <span className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">{t}</span>
            <span className="h-1 w-1 rounded-full bg-teal-400" />
          </div>
        ))}
      </div>
    </div>
  )
}
