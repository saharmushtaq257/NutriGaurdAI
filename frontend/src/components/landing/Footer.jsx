import { Activity } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="shell py-12">
        <div className="grid gap-9 lg:grid-cols-[1.25fr_2fr]">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-teal-500 to-mint-500 text-white">
                <Activity size={16} strokeWidth={2.5} />
              </span>
              <span className="text-[15px] font-semibold text-ink-900">NutriGuard<span className="text-teal-600"> AI</span></span>
            </div>
            <p className="mt-4 text-[12px] leading-relaxed text-slate-500">
              Dietary diversity and food-affordability risk screening. Built as a transparent AI pipeline:
              questionnaire → validated API → explainable model → affordable guidance.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[10px] text-slate-500">
              <span className="h-1.5 w-1.5 rounded-full bg-mint-500" />
              Model trained · metrics published
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">Product</div>
              <div className="mt-3 space-y-2 text-[12px] text-slate-600">
                <a href="#platform" className="block hover:text-teal-700">Platform</a>
                <a href="#method" className="block hover:text-teal-700">How it works</a>
                <a href="#data" className="block hover:text-teal-700">Data</a>
                <a href="#foods" className="block hover:text-teal-700">Food guidance</a>
              </div>
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">Evidence</div>
              <div className="mt-3 space-y-2 text-[12px] text-slate-600">
                <a href="#evidence" className="block hover:text-teal-700">Model card</a>
                <a href="#evidence" className="block hover:text-teal-700">Metrics</a>
                <a href="#faq" className="block hover:text-teal-700">FAQ</a>
                <span className="block text-slate-400">Cleaning report</span>
              </div>
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">Sources</div>
              <div className="mt-3 space-y-2 text-[12px] text-slate-600">
                <span className="block">CDC / NHANES</span>
                <span className="block">WHO · FAO · UNICEF</span>
                <span className="block">WDDS · HFIAS</span>
                <span className="block">Scikit-learn</span>
              </div>
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">Stack</div>
              <div className="mt-3 space-y-2 text-[12px] text-slate-600">
                <span className="block">React · Tailwind</span>
                <span className="block">FastAPI · Python</span>
                <span className="block">Scikit-learn</span>
                <span className="block">Open methodology</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-slate-200 pt-6 text-[10.5px] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 NutriGuard AI. Educational screening tool.</p>
          <p className="max-w-xl sm:text-right">
            <span className="font-medium text-slate-500">Not a medical diagnosis.</span> NutriGuard does not diagnose deficiencies or disease.
            Consult a qualified healthcare professional for medical advice.
          </p>
        </div>
      </div>
    </footer>
  )
}
