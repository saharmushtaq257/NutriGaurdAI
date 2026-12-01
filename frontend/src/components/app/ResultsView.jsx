import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  AlertTriangle, ArrowLeft, CheckCircle2, Cpu, Database, Download, Leaf, RefreshCw,
  ShieldCheck, Sparkles, TrendingUp, WifiOff,
} from 'lucide-react'
import { exportScreeningPdf, preloadPdfEngine } from '../../lib/reportPdf'

const RISK = {
  Low: {
    text: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200',
    ring: '#10b981', chip: 'bg-emerald-100 text-emerald-800', label: 'Low risk',
    copy: 'Your reported foods suggest lower early nutrition risk. Keep a varied intake and re-screen if your habits change.',
  },
  Moderate: {
    text: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200',
    ring: '#f59e0b', chip: 'bg-amber-100 text-amber-800', label: 'Moderate risk',
    copy: 'Some dietary patterns suggest possible inadequate intake. The nutrient estimates and food steps below are the highest-impact places to start.',
  },
  High: {
    text: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200',
    ring: '#ef4444', chip: 'bg-red-100 text-red-800', label: 'High risk',
    copy: 'Your reported foods suggest elevated early nutrition risk. Consider the actions below and speak with a healthcare or nutrition professional.',
  },
}

const DIVERSITY = {
  Low: {
    ring: '#ef4444', chip: 'bg-red-100 text-red-800', label: 'Low diversity',
    copy: 'Your selected food groups cover only a small part of the 10-group reference. This context is shown alongside the model estimate.',
  },
  Moderate: {
    ring: '#f59e0b', chip: 'bg-amber-100 text-amber-800', label: 'Moderate diversity',
    copy: 'Your selected food groups cover a moderate range. This context is shown alongside the model estimate.',
  },
  Good: {
    ring: '#10b981', chip: 'bg-emerald-100 text-emerald-800', label: 'Good diversity',
    copy: 'Your selected food groups cover a broad range. Keep rotating foods within each group for wider nutrient coverage.',
  },
}

const NUTRIENT = {
  High: { chip: 'bg-red-100 text-red-700', bar: 'bg-red-400' },
  Moderate: { chip: 'bg-amber-100 text-amber-700', bar: 'bg-amber-400' },
  Low: { chip: 'bg-emerald-100 text-emerald-700', bar: 'bg-emerald-400' },
}

const sevChip = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-amber-100 text-amber-700',
  low: 'bg-emerald-100 text-emerald-700',
}

export default function ResultsView({ result, onRestart, onHome }) {
  const s = RISK[result.risk_level] || RISK.Moderate
  const d = DIVERSITY[result.diversity_band] || DIVERSITY.Moderate
  const diversity = Math.max(0, Math.min(10, Math.round(result.diversity_score ?? 0)))
  const modelPrimary = result.screen_basis === 'model_estimate' && !result.offline
  const primaryScore = Math.max(0, Math.min(100, Math.round(result.risk_score ?? 0)))
  const C = 2 * Math.PI * 54
  const metrics = result.model?.metrics

  const [pdfState, setPdfState] = useState('idle') // idle | loading | error
  const [pdfError, setPdfError] = useState('')

  // Warm the PDF engine while the user reads the result, so clicking Download
  // never has to fetch a large chunk at that exact moment.
  useEffect(() => {
    preloadPdfEngine().catch(() => {})
  }, [])

  const handleDownload = async () => {
    if (pdfState === 'loading') return
    setPdfState('loading')
    setPdfError('')
    try {
      await exportScreeningPdf(result)
      setPdfState('idle')
    } catch (error) {
      setPdfState('error')
      setPdfError(error?.message || 'The PDF could not be generated.')
    }
  }

  return (
    <div className="app-bg min-h-screen pt-[72px]">
      <div className="shell py-10 lg:py-14">
        {/* header */}
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <button onClick={onHome} className="mb-3 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-fog-500 hover:text-ink-800">
              <ArrowLeft size={14} /> Home
            </button>
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-600">
              <Sparkles size={12} /> Screening complete
            </div>
            <h1 className="mt-1.5 text-[26px] font-semibold tracking-tight text-ink-900 sm:text-[32px]">Your nutrition-risk result</h1>
            <p className="mt-1.5 max-w-xl text-[13.5px] text-fog-500">
              {result.nutrient_basis === 'trained_nutrient_model'
                ? 'Trained nutrient-specific models provide the primary result. Overall dietary diversity is secondary context. Screening only — not a medical diagnosis.'
                : modelPrimary
                  ? 'The trained nutrient models are unavailable, so transparent intake estimates and questionnaire rules provide the result. Screening only — not a medical diagnosis.'
                  : 'The trained models are unavailable, so transparent questionnaire rules provide the result. Screening only — not a medical diagnosis.'}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            {result.offline && (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] text-fog-500">
                <WifiOff size={12} /> Offline rules
              </span>
            )}
            <button
              onClick={handleDownload}
              disabled={pdfState === 'loading'}
              className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-[12.5px] font-semibold text-teal-800 transition hover:bg-teal-100 disabled:cursor-wait disabled:opacity-70"
            >
              <Download size={13} /> {pdfState === 'loading' ? 'Preparing PDF…' : 'Download PDF'}
            </button>
            <button onClick={onRestart} className="inline-flex items-center gap-1.5 rounded-xl bg-ink-950 px-4 py-2.5 text-[12.5px] font-semibold text-white transition hover:bg-ink-900">
              <RefreshCw size={13} /> Retake
            </button>
          </div>
        </div>

        {pdfState === 'error' && (
          <div className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-[12.5px] text-red-800">
            <AlertTriangle size={15} className="shrink-0" />
            <span className="flex-1">
              {pdfError} You can still save this page with your browser&apos;s Print → Save as PDF.
            </span>
            <button
              onClick={handleDownload}
              className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-[11.5px] font-semibold text-red-800 hover:bg-red-100"
            >
              Try again
            </button>
          </div>
        )}

        {/* NUTRIENT-SPECIFIC RESULT - PRIMARY */}
        <div className="card-light rounded-3xl p-6 sm:p-7">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fog-500">Nutrient intake risk</span>
                <span className={`rounded-full px-2.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide ${result.nutrient_basis === 'trained_nutrient_model' ? 'bg-teal-100 text-teal-700' : 'bg-slate-100 text-fog-600'}`}>
                  {result.nutrient_basis === 'trained_nutrient_model' ? 'Primary - trained models' : 'Fallback - intake estimate'}
                </span>
              </div>
              <h2 className="mt-1 text-[18px] font-semibold text-ink-900">Where your diet may fall short</h2>
              <p className="mt-1.5 max-w-2xl text-[12.5px] leading-relaxed text-fog-500">
                {result.nutrient_basis === 'trained_nutrient_model'
                  ? 'One locally trained model per nutrient estimates the risk of inadequate dietary intake from your answers. Labels come from reported dietary intake, not blood tests. Screening only - not deficiency diagnoses.'
                  : 'Trained nutrient models are unavailable here, so transparent intake estimates from your reported foods are shown. Not blood tests and not deficiency diagnoses.'}
              </p>
            </div>
            <span className="text-[11px] text-fog-400">Adult dietary reference</span>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(result.nutrient_risks || []).map((n) => {
              const tone = NUTRIENT[n.risk] || NUTRIENT.Moderate
              return (
                <motion.div
                  key={n.key}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                  className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[13.5px] font-semibold text-ink-900">{n.label}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide ${tone.chip}`}>{n.risk} risk</span>
                  </div>
                  <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div className={`h-1.5 rounded-full ${tone.bar}`} style={{ width: `${Math.min(100, Math.max(0, n.coverage_pct || 0))}%` }} />
                  </div>
                  <div className="mt-2 text-[11.5px] text-fog-500">
                    {n.coverage_pct}% of reference ({n.estimated} / {n.reference} {n.unit})
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-white px-1.5 py-0.5 text-[9px] font-medium text-fog-500 ring-1 ring-slate-200">
                      {n.source === 'trained_nutrient_model' ? `Model estimate ${Math.round((n.probability ?? 0) * 100)}%` : 'Intake estimate'}
                    </span>
                    {n.cycle && <span className="text-[9px] text-fog-400">{n.cycle}</span>}
                  </div>
                  {n.missing_sources?.length > 0 && (
                    <div className="mt-2 text-[11px] leading-relaxed text-fog-400">
                      Missing sources: {n.missing_sources.join(', ')}
                    </div>
                  )}
                  <p className="mt-2 text-[11px] leading-relaxed text-fog-400">{n.note}</p>
                </motion.div>
              )
            })}
          </div>
          <p className="mt-4 text-[10.5px] leading-relaxed text-fog-400">
            Risk bands describe inadequate intake likelihood, not nutrient levels in your body. Sunlight, medication and medical conditions are not included.
          </p>
        </div>

        {/* OVERALL DIVERSITY - SECONDARY CONTEXT */}
        <div className="mt-5 grid gap-5 md:grid-cols-[300px_1fr] lg:grid-cols-[340px_1fr]">
          {/* score */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="card-light self-start rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fog-500">Overall diet diversity (secondary)</span>
              <span className={`rounded-full px-2.5 py-1 text-[10.5px] font-semibold ${s.chip}`}>{s.label}</span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide ${d.chip}`}>{d.label}</span>
              <span className="text-[10.5px] text-fog-400">{diversity} of 10 food groups</span>
            </div>

            <div className="mt-5 flex justify-center">
              <div className="relative h-40 w-40">
                <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                  <circle cx="60" cy="60" r="54" fill="none" stroke="#e9eff3" strokeWidth="9" />
                  <motion.circle
                    cx="60" cy="60" r="54" fill="none" stroke={s.ring} strokeWidth="9" strokeLinecap="round"
                    strokeDasharray={C}
                    initial={{ strokeDashoffset: C }}
                    animate={{ strokeDashoffset: C - (primaryScore / 100) * C }}
                    transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-[34px] font-bold leading-none text-ink-900">{primaryScore}</div>
                  <div className="mt-1 text-[10.5px] text-fog-400">
                    diversity context
                  </div>
                </div>
              </div>
            </div>

            <div className={`mt-5 rounded-xl border px-4 py-3 text-[12.5px] leading-relaxed ${s.bg} ${s.border} ${s.text}`}>
              <span className="font-semibold">{modelPrimary ? 'Model-based screening estimate.' : 'Questionnaire-based screening estimate.'}</span>
              <span className="mt-1 block">{s.copy}</span>
              <span className="mt-1 block text-[11.5px] opacity-80">{d.copy}</span>
            </div>

            <div className="mt-4 space-y-2">
              <Row icon={Cpu} label="Nutrient basis" value={result.nutrient_basis === 'trained_nutrient_model' ? '8 trained models' : 'Intake estimate'} />
              <Row icon={TrendingUp} label="Diversity model" value={result.probability == null ? '—' : `${Math.round(result.probability * 100)}%`} />
              <Row icon={Leaf} label="Food groups" value={`${diversity} of 10`} />
              <Row icon={Database} label="Dataset" value={result.model?.dataset || 'NHANES / WDDS'} />
            </div>
          </motion.div>

          {/* factors */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.08 }} className="card-light rounded-3xl p-6 sm:p-7">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fog-500">Contributing factors</div>
                <h2 className="mt-1 text-[18px] font-semibold text-ink-900">Dietary patterns & context</h2>
              </div>
              <AlertTriangle size={18} className="text-amber-400" />
            </div>

            <div className="mt-5 space-y-2.5">
              {(result.factors || []).map((f, i) => (
                <motion.div
                  key={f.name}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.12 + i * 0.05 }}
                  className="flex gap-3.5 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                >
                  <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${f.severity === 'high' ? 'bg-red-400' : f.severity === 'medium' ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13px] font-semibold text-ink-900">{f.name}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide ${sevChip[f.severity] || sevChip.low}`}>{f.severity}</span>
                    </div>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-fog-500">{f.detail}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* recommendations */}
        <div className="mt-5 card-light rounded-3xl p-6 sm:p-7">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-fog-500">Recommendations</div>
              <h2 className="mt-1 text-[18px] font-semibold text-ink-900">Food-based next steps</h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-fog-400"><Leaf size={12} className="text-mint-500" /> Evidence-informed · budget-aware</span>
          </div>

          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {(result.recommendations || []).map((r, i) => (
              <motion.div
                key={r.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.06 }}
                className="rounded-2xl border border-teal-100 bg-gradient-to-br from-teal-50/60 to-white p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="rounded-full bg-teal-100 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-wider text-teal-700">{r.tag}</span>
                  <CheckCircle2 size={15} className="shrink-0 text-mint-500" />
                </div>
                <h3 className="mt-2.5 text-[14px] font-semibold text-ink-900">{r.title}</h3>
                <p className="mt-1 text-[12.5px] leading-relaxed text-fog-600">{r.text}</p>
                {r.foods?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {r.foods.map((f) => (
                      <span key={f} className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10.5px] text-fog-600">{f}</span>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {/* model transparency */}
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div className="card-light rounded-3xl p-6">
            <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-fog-500"><Cpu size={14} className="text-teal-600" /> How this was calculated</div>
            <dl className="mt-4 space-y-2.5 text-[12.5px]">
              <div className="flex justify-between gap-4"><dt className="text-fog-500">Target</dt><dd className="text-right font-medium text-ink-800">{prettyTarget(result.target)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-fog-500">Model</dt><dd className="text-right font-medium text-ink-800">{result.model?.name || 'Rule engine'}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-fog-500">Version</dt><dd className="text-right font-medium text-ink-800">{result.model?.version || '1.0'}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-fog-500">Data basis</dt><dd className="text-right font-medium text-ink-800">{result.model?.dataset || '—'}</dd></div>
            </dl>
            {metrics && (
              <div className="mt-4 grid grid-cols-3 gap-2">
                {[['Precision', metrics.precision], ['Recall', metrics.recall], ['F1', metrics.f1]].map(([k, v]) => (
                  <div key={k} className="rounded-lg bg-slate-50 px-2.5 py-2 text-center">
                    <div className="text-[9.5px] uppercase tracking-wider text-fog-500">{k}</div>
                    <div className="mt-0.5 text-[15px] font-semibold text-ink-900">{v ?? '—'}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl bg-ink-900 p-6 text-slate-200">
            <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-slate-400"><ShieldCheck size={14} className="text-amber-400" /> Important disclaimer</div>
            <p className="mt-3 text-[12.5px] leading-relaxed text-slate-300">{result.disclaimer}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function prettyTarget(t) {
  if (!t) return 'Dietary diversity risk'
  const map = {
    low_dietary_diversity: 'Low dietary diversity',
    low_dietary_diversity_risk: 'Dietary diversity risk',
    low_iron_status: 'Low iron status',
  }
  return map[t] || t.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase())
}

function Row({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/60 px-3 py-2">
      <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] text-fog-500"><Icon size={12} className="mt-0.5 text-teal-600" /> {label}</span>
      <span className="text-right text-[11.5px] font-medium leading-snug text-ink-800">{value}</span>
    </div>
  )
}
