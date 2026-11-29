export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white px-6 py-10">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-6 items-start md:items-center justify-between text-sm text-muted">
        <div>
          <div className="font-bold text-ink mb-1">NutriGuard <span className="text-brand-600">AI</span></div>
          <p>Dietary diversity and affordability-related nutrition risk screening.</p>
          <p className="mt-2 text-xs max-w-xl">Disclaimer: NutriGuard AI is a screening tool, not a medical diagnosis. It does not provide medical advice. Consult a qualified healthcare professional for health concerns.</p>
        </div>
        <div className="text-xs space-y-1">
          <div><span className="font-medium text-ink">Sources:</span> WHO, FAO, UNICEF nutrition guidance</div>
          <div><span className="font-medium text-ink">Built for:</span> AI/ML Hackathon</div>
        </div>
      </div>
    </footer>
  )
}
