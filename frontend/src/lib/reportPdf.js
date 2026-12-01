// The standard PDF fonts are WinAnsi, so normalise typographic characters.
const safe = (value) =>
  String(value ?? '')
    .replace(/[—–−]/g, '-')
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/·/g, '-')
    .replace(/₹/g, 'Rs ')
    .replace(/[^\x20-\x7E\n]/g, '')

const PAGE_W = 595.28
const PAGE_H = 841.89
const M = 50
const CONTENT_W = PAGE_W - M * 2

// pdf-lib is a large dependency, so it stays out of the initial bundle. But a
// cold dynamic import at click time is fragile on slow links or a tunneled dev
// server (it can 504 before the chunk arrives). Cache the promise, warm it as
// soon as the results screen mounts, and retry once if the first load fails.
let pdfLibPromise = null

export function preloadPdfEngine() {
  if (!pdfLibPromise) {
    pdfLibPromise = import('pdf-lib').catch((error) => {
      pdfLibPromise = null
      throw error
    })
  }
  return pdfLibPromise
}

async function loadPdfLib() {
  try {
    return await preloadPdfEngine()
  } catch {
    // One retry: the first attempt may have hit a cold cache or a transient
    // network error through a tunnel.
    pdfLibPromise = null
    return preloadPdfEngine()
  }
}

export async function exportScreeningPdf(result) {
  let PDFDocument, StandardFonts, rgb
  try {
    ({ PDFDocument, StandardFonts, rgb } = await loadPdfLib())
  } catch (error) {
    const wrapped = new Error(
      'The PDF engine could not be loaded. Check your connection and try again.',
    )
    wrapped.cause = error
    throw wrapped
  }
  const color = (r, g, b) => rgb(r / 255, g / 255, b / 255)
  const TEAL = color(15, 118, 110)
  const INK = color(16, 42, 49)
  const MUTED = color(91, 114, 120)
  const LIGHT = color(245, 248, 247)
  const RED = color(153, 27, 27)
  const AMBER = color(146, 64, 14)
  const GREEN = color(6, 95, 70)
  const BORDER = color(223, 232, 230)
  const WHITE = color(255, 255, 255)

  const pdfDoc = await PDFDocument.create()
  const regular = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)
  let page = pdfDoc.addPage([PAGE_W, PAGE_H])
  let y = 0

  const wrap = (text, font, size, maxWidth) => {
    const words = safe(text).split(/\s+/).filter(Boolean)
    const lines = []
    let current = ''
    words.forEach((word) => {
      const candidate = current ? `${current} ${word}` : word
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        current = candidate
      } else {
        if (current) lines.push(current)
        current = word
      }
    })
    if (current) lines.push(current)
    return lines.length ? lines : ['']
  }

  const newPage = () => {
    page = pdfDoc.addPage([PAGE_W, PAGE_H])
    y = PAGE_H - 55
    page.drawText('NUTRIGUARD AI - SCREENING REPORT (CONTINUED)', {
      x: M, y, size: 8, font: bold, color: TEAL,
    })
    y -= 16
  }

  const ensure = (needed) => {
    if (y - needed < 55) newPage()
  }

  const text = (value, {
    size = 10, strong = false, tone = INK, gap = 3, x = M, width = CONTENT_W,
  } = {}) => {
    const font = strong ? bold : regular
    wrap(value, font, size, width).forEach((lineText) => {
      ensure(size * 1.5)
      page.drawText(lineText, { x, y: y - size, size, font, color: tone })
      y -= size * 1.45
    })
    y -= gap
  }

  const rule = () => {
    page.drawLine({ start: { x: M, y }, end: { x: PAGE_W - M, y }, thickness: 0.6, color: BORDER })
    y -= 12
  }

  const section = (title) => {
    ensure(58)
    y -= 10 // breathing room between the previous block and this heading
    page.drawText(safe(title).toUpperCase(), { x: M, y: y - 11, size: 11, font: bold, color: TEAL })
    y -= 20
    rule()
  }

  // Keep small numbers from looking like a bug ("0" reads better as "<0.1").
  const num = (value) => {
    const n = Number(value) || 0
    if (n > 0 && n < 0.1) return '<0.1'
    return String(Math.round(n * 10) / 10)
  }

  // ---- header ----
  page.drawRectangle({ x: 0, y: PAGE_H - 86, width: PAGE_W, height: 86, color: TEAL })
  page.drawText('NutriGuard AI', { x: M, y: PAGE_H - 42, size: 20, font: bold, color: WHITE })
  page.drawText('Nutrient-intake screening report - dietary intake, not a blood test', {
    x: M, y: PAGE_H - 60, size: 9, font: regular, color: color(220, 245, 238),
  })
  const stamp = safe(
    new Date().toLocaleString(undefined, {
      year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit',
    }),
  )
  page.drawText(stamp, {
    // Right-align against the margin so the stamp never runs off the page.
    x: PAGE_W - M - regular.widthOfTextAtSize(stamp, 8),
    y: PAGE_H - 60, size: 8, font: regular,
    color: color(220, 245, 238),
  })
  y = PAGE_H - 110

  // ---- headline result ----
  const risk = safe(result.risk_level || 'Moderate')
  const score = Math.max(0, Math.min(100, Math.round(result.risk_score ?? 0)))
  const probability = result.probability == null ? null : Math.round(result.probability * 100)
  const nutrientPrimary = result.nutrient_basis === 'trained_nutrient_model'
  const tone = risk === 'High' ? RED : risk === 'Low' ? GREEN : AMBER

  const boxH = 122
  const boxY = y - boxH
  page.drawRectangle({
    x: M, y: boxY, width: CONTENT_W, height: boxH,
    color: LIGHT, borderColor: TEAL, borderWidth: 1,
  })
  page.drawText('YOUR SCREENING RESULT', { x: M + 14, y: y - 18, size: 8, font: bold, color: MUTED })
  page.drawText(`${risk} risk`, { x: M + 14, y: y - 48, size: 22, font: bold, color: tone })
  page.drawText(`Screening score: ${score} / 100`, { x: M + 14, y: y - 70, size: 9, font: regular, color: INK })
  page.drawText(`Basis: ${nutrientPrimary ? 'Trained nutrient models' : 'Intake estimates / questionnaire rules'}`, {
    x: M + 14, y: y - 84, size: 9, font: regular, color: INK,
  })
  page.drawText(`Food groups: ${Math.round(result.diversity_score ?? 0)} of 10 (${safe(result.diversity_band || 'Moderate')})`, {
    x: 300, y: y - 70, size: 9, font: regular, color: INK,
  })
  page.drawText(`Model probability: ${probability == null ? 'not available' : `${probability}%`}`, {
    x: 300, y: y - 84, size: 9, font: regular, color: INK,
  })
  y = boxY - 22

  // ---- current picture ----
  section('Your current screening picture')
  text(
    nutrientPrimary
      ? 'Locally trained, nutrient-specific models produced the primary screening result from your reported diet, portion size, frequency, supplement use and demographics. Labels are based on dietary intake, not blood tests. Overall dietary diversity and affordability are secondary context.'
      : 'Trained nutrient models were unavailable, so transparent intake estimates from your reported foods and questionnaire rules produced this result. Not a blood test or deficiency diagnosis.',
    { size: 9.5, gap: 4 },
  )
  const model = result.model || {}
  const metrics = model.metrics || {}
  const facts = [
    `Model: ${model.name || 'NutriGuard rule engine'} (${model.kind === 'trained_ml' ? 'trained ML' : 'rules fallback'})`,
    `Model version: ${model.version || '1.0'}`,
    `Data basis: ${model.dataset || `NHANES / WDDS${result.offline ? ' - offline' : ''}`}`,
    `Nutrient basis: ${nutrientPrimary ? 'trained nutrient-specific models' : 'intake-pattern estimate'}`,
    `Overall diversity model: ${safe(result.target || 'low dietary diversity risk')}`,
  ]
  if (metrics.precision != null || metrics.recall != null || metrics.roc_auc != null) {
    facts.push(
      `Published held-out metrics: precision ${metrics.precision ?? '-'}, recall ${metrics.recall ?? '-'}, F1 ${metrics.f1 ?? '-'}, PR-AUC ${metrics.pr_auc ?? '-'}, ROC-AUC ${metrics.roc_auc ?? '-'}`,
    )
  }
  facts.forEach((fact) => text(`- ${fact}`, { size: 9, gap: 1, tone: MUTED }))

  // ---- factors ----
  section('Why this result - contributing factors')
  const factors = result.factors || []
  if (!factors.length) {
    text('No individual factors were reported for this screening.', { size: 9, tone: MUTED })
  } else {
    factors.forEach((factor) => {
      ensure(30)
      const sev = String(factor.severity || 'medium').toUpperCase()
      const sevTone = sev === 'HIGH' ? RED : sev === 'LOW' ? GREEN : AMBER
      const tag = `[${sev}]`
      // Measure the tag so a long label like [MEDIUM] never overlaps the name.
      const indent = bold.widthOfTextAtSize(tag, 9) + 12
      page.drawText(tag, { x: M, y: y - 9, size: 9, font: bold, color: sevTone })
      page.drawText(safe(factor.name), { x: M + indent, y: y - 9, size: 9.5, font: bold, color: INK })
      y -= 15
      text(safe(factor.detail), {
        size: 9, gap: 2, tone: MUTED, x: M + indent, width: CONTENT_W - indent,
      })
    })
  }

  // ---- nutrient intake risk ----
  section('Nutrient intake risk - PRIMARY RESULT')
  text(
    nutrientPrimary
      ? 'One locally trained model per nutrient estimates the risk of inadequate dietary intake from your answers. Labels come from reported dietary intake, not blood tests. These are screening estimates, not deficiency diagnoses.'
      : 'Trained nutrient models were unavailable, so these are intake-pattern estimates from the foods you reported. They are not blood tests, not nutrient levels in the body and not deficiency diagnoses.',
    { size: 9, gap: 3, tone: MUTED },
  )
  const nutrients = result.nutrient_risks || []
  if (!nutrients.length) {
    text('No nutrient estimates were generated for this screening.', { size: 9, tone: MUTED })
  } else {
    nutrients.forEach((n) => {
      ensure(30)
      const band = String(n.risk || 'Moderate').toUpperCase()
      const bandTone = band === 'HIGH' ? RED : band === 'LOW' ? GREEN : AMBER
      const tag = `[${band} RISK]`
      const indent = bold.widthOfTextAtSize(tag, 9) + 12
      page.drawText(tag, { x: M, y: y - 9, size: 9, font: bold, color: bandTone })
      page.drawText(
        `${safe(n.label)} - ${n.coverage_pct}% of reference (${num(n.estimated)} / ${num(n.reference)} ${safe(n.unit)})`,
        { x: M + indent, y: y - 9, size: 9, font: bold, color: INK },
      )
      y -= 16
      if (n.missing_sources?.length) {
        text(`Missing sources: ${n.missing_sources.map(safe).join(', ')}`, { size: 8.5, gap: 1, tone: MUTED, x: M + 12 })
      }
      const basisLine = n.source === 'trained_nutrient_model'
        ? `Source: trained intake-adequacy model (${Math.round((n.probability ?? 0) * 100)}% estimated risk of inadequate intake${n.cycle ? `, ${n.cycle}` : ''}).`
        : 'Source: transparent intake estimate (trained model unavailable).'
      text(basisLine, { size: 8.5, gap: 1, tone: MUTED, x: M + 12 })
      text(safe(n.note), { size: 8.5, gap: 3, tone: MUTED, x: M + 12, width: CONTENT_W - 12 })
    })
  }

  // ---- recommendations ----
  section('Recommended next steps')
  const recommendations = result.recommendations || []
  if (!recommendations.length) {
    text('No specific recommendations were generated for this screening.', { size: 9, tone: MUTED })
  } else {
    recommendations.forEach((rec, index) => {
      ensure(50)
      text(`${index + 1}. ${safe(rec.title)}`, { size: 10, strong: true, tone: TEAL, gap: 2 })
      text(safe(rec.text), { size: 9, gap: 1 })
      if (rec.tag) text(`Focus: ${safe(rec.tag)}`, { size: 8.5, tone: MUTED, gap: 1 })
      if (Array.isArray(rec.foods) && rec.foods.length) {
        text(`Food options: ${rec.foods.map(safe).join(', ')}`, { size: 8.5, tone: MUTED, gap: 4 })
      }
    })
  }

  // ---- disclaimer ----
  section('Important disclaimer')
  text(
    result.disclaimer ||
      'NutriGuard AI is a screening tool, not a medical diagnosis. Results are estimates from self-reported answers and do not diagnose any deficiency or disease. If you are concerned about your health, please consult a qualified healthcare professional.',
    { size: 9, gap: 2 },
  )
  text('This report was generated on your device. Your answers are not stored or sent anywhere except for this screening request.', {
    size: 8.5, tone: MUTED, gap: 2,
  })

  // ---- footers ----
  const pages = pdfDoc.getPages()
  pages.forEach((p, index) => {
    p.drawText('NutriGuard AI - Screening estimate only, not a medical diagnosis - www.cdc.gov/nchs/nhanes', {
      x: M, y: 24, size: 7.5, font: regular, color: MUTED,
    })
    const label = `Page ${index + 1} of ${pages.length}`
    p.drawText(label, {
      x: PAGE_W - M - regular.widthOfTextAtSize(label, 7.5), y: 24, size: 7.5, font: regular, color: MUTED,
    })
  })

  const bytes = await pdfDoc.save()
  const blob = new Blob([bytes], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `NutriGuard-Screening-Report-${new Date().toISOString().slice(0, 10)}.pdf`
  document.body.appendChild(link)
  link.click()
  link.remove()
  // Revoking immediately can cancel the download in some browsers.
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}
