// Temporary client-side screening logic.
// Replace with FastAPI /predict endpoint once backend + ML are connected.
// IMPORTANT: This is a screening estimate, not a medical diagnosis.

export const FOOD_GROUPS = [
  { id: 'grains', label: 'Grains / staples', example: 'Rice, roti, bread, oats' },
  { id: 'legumes', label: 'Legumes / pulses', example: 'Lentils, beans, chickpeas' },
  { id: 'dairy', label: 'Dairy', example: 'Milk, yogurt, cheese' },
  { id: 'protein', label: 'Protein foods', example: 'Eggs, fish, chicken, meat' },
  { id: 'vegetables', label: 'Vegetables', example: 'Leafy greens, carrots, tomatoes' },
  { id: 'fruits', label: 'Fruits', example: 'Banana, apple, citrus, seasonal fruit' },
  { id: 'nuts', label: 'Nuts / seeds', example: 'Peanuts, almonds, seeds' },
]

export function calculateScreening(a) {
  const groups = a.foodGroups?.length || 0
  const maxGroups = FOOD_GROUPS.length
  let score = 0
  const factors = []

  // Dietary diversity (0-40)
  const diversityScore = Math.round((1 - groups / maxGroups) * 40)
  score += diversityScore
  if (groups <= 3) {
    factors.push({ name: 'Low dietary diversity', detail: `Only ${groups} of ${maxGroups} food groups consumed regularly. A diverse diet helps cover nutrient needs.`, severity: 'high' })
  } else if (groups <= 5) {
    factors.push({ name: 'Moderate dietary diversity', detail: `${groups} of ${maxGroups} food groups consumed. Adding more variety can reduce nutritional risk.`, severity: 'medium' })
  } else {
    factors.push({ name: 'Good dietary diversity', detail: `${groups} of ${maxGroups} food groups consumed regularly.`, severity: 'low' })
  }

  // Meals per day (0-15)
  const meals = Number(a.mealsPerDay || 3)
  if (meals <= 1) { score += 15; factors.push({ name: 'Very low meal frequency', detail: 'Eating 1 or fewer meals daily can limit nutrient intake.', severity: 'high' }) }
  else if (meals === 2) { score += 8; factors.push({ name: 'Low meal frequency', detail: 'Eating 2 meals daily may limit nutrient intake for some people.', severity: 'medium' }) }
  else { factors.push({ name: 'Adequate meal frequency', detail: `${meals} meals per day reported.`, severity: 'low' }) }

  // Food affordability (0-20)
  const afford = a.affordability
  if (afford === 'often') { score += 20; factors.push({ name: 'Food affordability challenge', detail: 'Often unable to afford balanced meals. Food insecurity is strongly associated with nutritional risk.', severity: 'high' }) }
  else if (afford === 'sometimes') { score += 10; factors.push({ name: 'Occasional affordability challenge', detail: 'Sometimes unable to afford balanced meals.', severity: 'medium' }) }
  else { factors.push({ name: 'Food affordability stable', detail: 'No frequent affordability barrier reported.', severity: 'low' }) }

  // Skip meals due to cost (0-10)
  if (a.skipMeals === 'yes') { score += 10; factors.push({ name: 'Meals skipped due to cost', detail: 'Skipping meals due to cost/availability increases nutritional risk.', severity: 'high' }) }

  // Fruits/vegetables (0-10)
  const fv = a.fruitsVeg
  if (fv === 'rarely') { score += 10; factors.push({ name: 'Low fruit/vegetable intake', detail: 'Rarely consuming fruits and vegetables reduces micronutrient and fiber diversity.', severity: 'high' }) }
  else if (fv === 'sometimes') { score += 5; factors.push({ name: 'Moderate fruit/vegetable intake', detail: 'Fruits and vegetables consumed a few times per week.', severity: 'medium' }) }

  // Protein source (0-5)
  if (a.proteinFrequency === 'rarely') { score += 5; factors.push({ name: 'Low protein source frequency', detail: 'Protein-rich foods consumed rarely. Consider affordable options like lentils, eggs, or beans.', severity: 'medium' }) }

  score = Math.min(100, Math.max(0, score))
  let riskLevel = 'Low'
  if (score >= 55) riskLevel = 'High'
  else if (score >= 30) riskLevel = 'Moderate'

  const recommendations = buildRecommendations(a, riskLevel)
  return {
    riskLevel,
    score,
    factors: factors.sort((x, y) => ({ high: 0, medium: 1, low: 2 }[x.severity] - { high: 0, medium: 1, low: 2 }[y.severity])),
    recommendations,
    disclaimer: 'NutriGuard AI is a screening tool, not a medical diagnosis. Results are based on self-reported questionnaire responses and should not replace professional medical advice.',
    modelInfo: { type: 'Demo screening logic', note: 'Will be replaced by trained Scikit-learn model after dataset selection and evaluation.' },
  }
}

function buildRecommendations(a, riskLevel) {
  const recs = []
  const groups = a.foodGroups || []
  if (!groups.includes('legumes')) recs.push({ title: 'Add affordable legumes', text: 'Lentils, beans, and chickpeas are cost-effective sources of protein, fiber, and iron. Try adding them 3-4 times per week.', tag: 'Budget protein' })
  if (!groups.includes('vegetables') || a.fruitsVeg === 'rarely') recs.push({ title: 'Increase vegetables and fruits', text: 'Use seasonal and local produce where possible. Frozen or dried options can also be affordable and nutritious.', tag: 'Diversity' })
  if (!groups.includes('protein') || a.proteinFrequency === 'rarely') recs.push({ title: 'Include regular protein sources', text: 'Eggs, lentils, dairy, canned fish, or beans can improve protein variety. Choose options that fit your budget and culture.', tag: 'Protein' })
  if (a.affordability !== 'never') recs.push({ title: 'Plan budget-friendly meals', text: 'Batch cooking staples (rice, lentils, beans), buying seasonal produce, and reducing food waste can stretch a limited budget.', tag: 'Affordability' })
  if (!groups.includes('dairy')) recs.push({ title: 'Consider calcium sources', text: 'If dairy is unavailable or unsuitable, consider fortified alternatives or other calcium sources appropriate to your diet.', tag: 'Nutrients' })
  if (recs.length < 3) recs.push({ title: 'Maintain dietary variety', text: 'Continue including foods from different groups across the week. Small additions can improve diversity over time.', tag: 'Maintenance' })
  return recs.slice(0, 4)
}
