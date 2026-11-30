// Intake-pattern estimate used by the offline fallback. Mirrors
// backend/app/services/mapping.py. NOT a blood test or a diagnosis.

export const WEEKLY_SERVINGS = {
  grains: 14, legumes: 4, dairy: 5, meat: 4, dark_leafy: 3,
  vitamin_a: 2, other_veg: 4, fruit: 4, nuts: 3, oils: 6,
}

export const FREQUENCY_MULTIPLIER = { daily: 1.6, sometimes: 1, rarely: 0.45 }

export const PER_SERVING = {
  grains: { iron_mg: 1.6, folate_mcg: 45, b12_mcg: 0.02, vitc_mg: 0.5, vita_rae: 12, calcium_mg: 20, zinc_mg: 0.8, vitd_mcg: 0.1 },
  legumes: { iron_mg: 3.4, folate_mcg: 120, b12_mcg: 0, vitc_mg: 1.5, vita_rae: 6, calcium_mg: 45, zinc_mg: 1.6, vitd_mcg: 0 },
  dairy: { iron_mg: 0.1, folate_mcg: 12, b12_mcg: 1.1, vitc_mg: 1, vita_rae: 70, calcium_mg: 290, zinc_mg: 1, vitd_mcg: 1 },
  meat: { iron_mg: 2.2, folate_mcg: 8, b12_mcg: 1.6, vitc_mg: 0, vita_rae: 40, calcium_mg: 15, zinc_mg: 2.6, vitd_mcg: 1.3 },
  dark_leafy: { iron_mg: 2.4, folate_mcg: 130, b12_mcg: 0, vitc_mg: 22, vita_rae: 380, calcium_mg: 100, zinc_mg: 0.4, vitd_mcg: 0 },
  vitamin_a: { iron_mg: 0.5, folate_mcg: 22, b12_mcg: 0, vitc_mg: 9, vita_rae: 620, calcium_mg: 30, zinc_mg: 0.3, vitd_mcg: 0 },
  other_veg: { iron_mg: 0.7, folate_mcg: 34, b12_mcg: 0, vitc_mg: 18, vita_rae: 90, calcium_mg: 25, zinc_mg: 0.3, vitd_mcg: 0 },
  fruit: { iron_mg: 0.3, folate_mcg: 18, b12_mcg: 0, vitc_mg: 38, vita_rae: 45, calcium_mg: 15, zinc_mg: 0.2, vitd_mcg: 0 },
  nuts: { iron_mg: 1.6, folate_mcg: 40, b12_mcg: 0, vitc_mg: 0.3, vita_rae: 2, calcium_mg: 45, zinc_mg: 1.7, vitd_mcg: 0 },
  oils: { iron_mg: 0, folate_mcg: 0, b12_mcg: 0, vitc_mg: 0, vita_rae: 30, calcium_mg: 1, zinc_mg: 0, vitd_mcg: 0 },
}

export const NUTRIENT_PANEL = [
  { key: 'iron_mg', label: 'Iron', reference: 10, unit: 'mg/day', sources: ['legumes', 'dark_leafy', 'meat', 'grains', 'nuts'] },
  { key: 'folate_mcg', label: 'Folate', reference: 400, unit: 'mcg/day', sources: ['dark_leafy', 'legumes', 'fruit', 'grains', 'other_veg'] },
  { key: 'b12_mcg', label: 'Vitamin B12', reference: 2.4, unit: 'mcg/day', sources: ['meat', 'dairy'] },
  { key: 'vitd_mcg', label: 'Vitamin D', reference: 10, unit: 'mcg/day', sources: ['dairy', 'meat', 'oils'], note: 'Dietary sources only; sunlight and supplements are not included.' },
  { key: 'calcium_mg', label: 'Calcium', reference: 1000, unit: 'mg/day', sources: ['dairy', 'dark_leafy', 'nuts', 'legumes'] },
  { key: 'vita_rae', label: 'Vitamin A', reference: 700, unit: 'mcg RAE/day', sources: ['vitamin_a', 'dark_leafy', 'dairy', 'meat'] },
  { key: 'b6_mg', label: 'Vitamin B6', reference: 1.1, unit: 'mg/day', sources: ['meat', 'legumes', 'grains', 'nuts'] },
]

export const GROUP_LABELS = {
  grains: 'grains and staples', legumes: 'legumes and pulses', dairy: 'dairy',
  meat: 'fish, eggs and meat', dark_leafy: 'dark leafy greens',
  vitamin_a: 'vitamin A rich produce', other_veg: 'other vegetables',
  fruit: 'fruit', nuts: 'nuts and seeds', oils: 'oils and fats',
}

export function estimateIntakes(groups, fruitsVeg = 'sometimes', proteinFrequency = 'sometimes') {
  const totals = {}
  for (const group of groups || []) {
    let servings = WEEKLY_SERVINGS[group] || 0
    if (group === 'fruit') servings *= FREQUENCY_MULTIPLIER[fruitsVeg] ?? 1
    if (['meat', 'legumes', 'dairy'].includes(group)) servings *= FREQUENCY_MULTIPLIER[proteinFrequency] ?? 1
    const daily = servings / 7
    for (const [nutrient, perServing] of Object.entries(PER_SERVING[group] || {})) {
      totals[nutrient] = (totals[nutrient] || 0) + perServing * daily
    }
  }
  return totals
}

export function nutrientRisks(groups, fruitsVeg, proteinFrequency) {
  const totals = estimateIntakes(groups, fruitsVeg, proteinFrequency)
  const present = new Set(groups || [])
  return NUTRIENT_PANEL.map((spec) => {
    const value = totals[spec.key] || 0
    const ratio = spec.reference ? value / spec.reference : 0
    const risk = ratio < 0.5 ? 'High' : ratio < 0.85 ? 'Moderate' : 'Low'
    const missing = spec.sources.filter((s) => !present.has(s)).map((s) => GROUP_LABELS[s]).slice(0, 3)
    const note = spec.note || (risk !== 'Low'
      ? 'Coverage below the adult reference from the foods reported; adding missing sources may help.'
      : 'Reported foods roughly cover the adult reference intake.')
    return {
      key: spec.key, label: spec.label, risk,
      estimated: Math.round(value * 10) / 10,
      reference: spec.reference, unit: spec.unit,
      coverage: Math.round(ratio * 100) / 100,
      coverage_pct: Math.round(ratio * 100),
      missing_sources: missing, note,
      source: 'intake_estimate', probability: null, cycle: null,
    }
  })
}
