// Transparent fallback screening logic (used when the API or trained model is offline).
// The live API's trained model is primary; this WDDS/HFIAS-style rule scorer is the
// documented fallback. Probability is null offline. SCREENING ESTIMATE ONLY - NOT A DIAGNOSIS.
import { nutrientRisks } from './nutrients'

export const FOOD_GROUPS = [
  { id: 'grains', label: 'Grains & staples', example: 'Rice, roti, bread, maize, oats', nutrient: 'Energy, B vitamins' },
  { id: 'legumes', label: 'Legumes & pulses', example: 'Lentils, beans, chickpeas', nutrient: 'Protein, iron, folate' },
  { id: 'dairy', label: 'Dairy', example: 'Milk, yogurt, cheese', nutrient: 'Calcium, B12' },
  { id: 'meat', label: 'Meat, fish & eggs', example: 'Chicken, fish, beef, eggs', nutrient: 'Protein, iron, B12' },
  { id: 'dark_leafy', label: 'Dark leafy greens', example: 'Spinach, mustard greens, kale', nutrient: 'Iron, vitamin A, folate' },
  { id: 'vitamin_a', label: 'Vitamin A rich fruit/veg', example: 'Carrot, pumpkin, mango, papaya', nutrient: 'Vitamin A' },
  { id: 'other_veg', label: 'Other vegetables', example: 'Tomato, onion, okra, cabbage', nutrient: 'Fiber, vitamin C' },
  { id: 'fruit', label: 'Fruit', example: 'Banana, apple, citrus, dates', nutrient: 'Vitamin C, fiber' },
  { id: 'nuts', label: 'Nuts & seeds', example: 'Peanuts, almonds, sesame', nutrient: 'Healthy fats, zinc' },
  { id: 'oils', label: 'Oils & fats', example: 'Cooking oil, ghee, butter', nutrient: 'Essential fats' },
]

export const GROUP_MAP = Object.fromEntries(FOOD_GROUPS.map((g) => [g.id, g]))

// Foods people actually eat. The questionnaire asks how often each is eaten
// (rather than "do you eat nutrient-rich foods?"), and the answers are mapped
// onto the model's food-group features. Same ids as backend/app/foods.py.
export const FOOD_FREQUENCY = [
  { id: 'grains', label: 'Rice, roti, bread, maize or oats', groups: ['grains'] },
  { id: 'eggs', label: 'Eggs', groups: ['meat'] },
  { id: 'meat_chicken', label: 'Meat or chicken', groups: ['meat'] },
  { id: 'fish', label: 'Fish', groups: ['meat'] },
  { id: 'lentils_beans', label: 'Lentils, beans or chickpeas', groups: ['legumes'] },
  { id: 'milk_yogurt', label: 'Milk, yogurt or cheese', groups: ['dairy'] },
  { id: 'leafy_vegetables', label: 'Leafy greens (spinach, mustard greens)', groups: ['dark_leafy', 'other_veg'] },
  { id: 'orange_vegetables', label: 'Carrot, pumpkin, mango or papaya', groups: ['vitamin_a', 'other_veg'] },
  { id: 'other_vegetables', label: 'Other vegetables (tomato, onion, okra)', groups: ['other_veg'] },
  { id: 'fruit', label: 'Fruit', groups: ['fruit'] },
  { id: 'nuts_seeds', label: 'Nuts or seeds', groups: ['nuts'] },
  { id: 'oils_fats', label: 'Cooking oil, ghee or butter', groups: ['oils'] },
]

export const FOOD_FREQUENCY_OPTIONS = [
  { id: 'daily', label: 'Daily' },
  { id: 'most_days', label: 'Most days' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'rarely', label: 'Rarely' },
]

const FRUIT_VEG_ITEMS = ['fruit', 'leafy_vegetables', 'orange_vegetables', 'other_vegetables']
const PROTEIN_ITEMS = ['eggs', 'meat_chicken', 'fish', 'lentils_beans', 'milk_yogurt']

export function groupsFromFoods(foods = {}) {
  const set = new Set()
  for (const item of FOOD_FREQUENCY) {
    const freq = foods[item.id]
    if (freq && freq !== 'rarely') item.groups.forEach((g) => set.add(g))
  }
  return [...set]
}

const coarseFrequency = (foods, ids) => {
  const eaten = ids.map((id) => foods[id]).filter((f) => f && f !== 'rarely')
  if (eaten.some((f) => f === 'daily' || f === 'most_days')) return 'daily'
  return eaten.length ? 'sometimes' : 'rarely'
}

export const fruitsVegFromFoods = (foods = {}) => coarseFrequency(foods, FRUIT_VEG_ITEMS)
export const proteinFromFoods = (foods = {}) => coarseFrequency(foods, PROTEIN_ITEMS)

const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1)

export function localScreening(a) {
  const groups = a.food_groups || []
  const nGroups = groups.length
  const factors = []
  let score = 0

  // 1. Dietary diversity (0-42) - WDDS style, 10 groups
  const diversityRisk = Math.round(Math.max(0, (1 - nGroups / FOOD_GROUPS.length)) * 42)
  score += diversityRisk
  if (nGroups <= 3) {
    factors.push({
      name: 'Very low dietary diversity',
      detail: `Only ${nGroups} of 10 food groups eaten regularly. Low diversity is associated with lower micronutrient intake in population studies.`,
      severity: 'high', weight: diversityRisk,
    })
  } else if (nGroups <= 5) {
    factors.push({
      name: 'Limited dietary diversity',
      detail: `${nGroups} of 10 food groups eaten regularly. Adding a few more groups would broaden nutrient coverage.`,
      severity: 'medium', weight: diversityRisk,
    })
  } else if (nGroups <= 7) {
    factors.push({
      name: 'Moderate dietary diversity',
      detail: `${nGroups} of 10 food groups eaten regularly. A good base — a little more variety may help.`,
      severity: 'low', weight: diversityRisk,
    })
  } else {
    factors.push({
      name: 'Good dietary diversity',
      detail: `${nGroups} of 10 food groups eaten regularly.`,
      severity: 'low', weight: diversityRisk,
    })
  }

  // 2. Missing key protective groups (each 5)
  const essential = [
    ['legumes', 'legume/pulse group'],
    ['dark_leafy', 'dark leafy greens'],
    ['fruit', 'fruit group'],
    ['meat', 'meat/fish/egg group'],
  ]
  for (const [id, label] of essential) {
    if (!groups.includes(id)) {
      score += 5
      factors.push({
        name: `No regular ${label}`,
        detail: `This group is a key source of ${lowerFirst(GROUP_MAP[id].nutrient)}. ${GROUP_MAP[id].example} are affordable options.`,
        severity: 'medium', weight: 5,
      })
    }
  }

  // 3. Fruit & vegetable frequency (0-10)
  if (a.fruits_veg === 'rarely') {
    score += 10
    factors.push({ name: 'Rare fruit & vegetable intake', detail: 'Eating fruits and vegetables rarely can lower vitamin, mineral and fiber intake.', severity: 'high', weight: 10 })
  } else if (a.fruits_veg === 'sometimes') {
    score += 5
    factors.push({ name: 'Occasional fruit & vegetable intake', detail: 'Fruit and vegetables a few times a week — aim for daily where affordable.', severity: 'medium', weight: 5 })
  }

  // 4. Affordability / access are secondary context, not the main prediction.
  if (a.affordability === 'often') {
    score += 6
    factors.push({ name: 'Food affordability pressure (secondary)', detail: 'Often unable to afford balanced meals. This can shape food choices but is not the main prediction.', severity: 'low', weight: 6 })
  } else if (a.affordability === 'sometimes') {
    score += 3
    factors.push({ name: 'Occasional affordability pressure (secondary)', detail: 'Sometimes unable to afford balanced meals. Supporting context only.', severity: 'low', weight: 3 })
  }
  if (a.skip_meals) {
    score += 4
    factors.push({ name: 'Meals skipped due to cost (secondary)', detail: 'Skipping meals for cost or availability can reduce total intake. Supporting context only.', severity: 'low', weight: 4 })
  }

  // 5. Access (secondary context)
  if (a.access === 'difficult') {
    score += 3
    factors.push({ name: 'Limited fresh food access (secondary)', detail: 'Difficulty accessing fresh food nearby can limit choices. Supporting context only.', severity: 'low', weight: 3 })
  } else if (a.access === 'moderate') {
    score += 1
  }

  // 6. Meal frequency (0-8)
  const meals = Number(a.meals_per_day || 3)
  if (meals <= 1) {
    score += 8
    factors.push({ name: 'Very low meal frequency', detail: 'One or fewer meals a day can make nutrient needs hard to meet.', severity: 'high', weight: 8 })
  } else if (meals === 2) {
    score += 4
    factors.push({ name: 'Low meal frequency', detail: 'Two meals a day may limit total nutrient intake.', severity: 'medium', weight: 4 })
  }

  // 7. Reported symptoms (0-8, context only)
  const symptoms = a.symptoms || []
  if (symptoms.length) {
    score += Math.min(8, symptoms.length * 2)
    factors.push({
      name: 'Reported symptoms worth noting',
      detail: `You reported: ${symptoms.join(', ')}. These are non-specific and not diagnostic, but can accompany poor nutritional status.`,
      severity: 'medium', weight: Math.min(8, symptoms.length * 2),
    })
  }

  score = Math.max(0, Math.min(100, Math.round(score)))
  const risk_level = score >= 60 ? 'High' : score >= 32 ? 'Moderate' : 'Low'

  // Primary signal: the food groups the person actually selected.
  const diversity_score = groups.length
  const diversity_band = diversity_score <= 3 ? 'Low' : diversity_score <= 6 ? 'Moderate' : 'Good'

  return {
    risk_level,
    risk_score: score,
    diversity_score,
    diversity_band,
    screen_basis: 'questionnaire_score',
    probability: null,
    target: 'low_dietary_diversity_risk',
    factors: factors.sort((x, y) => ({ high: 0, medium: 1, low: 2 }[x.severity] - { high: 0, medium: 1, low: 2 }[y.severity])),
    nutrient_risks: nutrientRisks(groups, a.fruits_veg, a.protein_frequency),
    nutrient_basis: 'intake_estimate',
    recommendations: buildRecommendations(a, groups),
    model: {
      name: 'NutriGuard rule engine (fallback)',
      version: '1.0-web',
      kind: 'transparent_rules',
      dataset: 'WDDS-style food groups + HFIAS-style items',
      metrics: null,
      notes: 'Trained nutrient-specific models are unavailable offline, so transparent intake estimates from your questionnaire answers are shown instead. Not a blood test, not a deficiency diagnosis. Affordability is secondary context.',
    },
    disclaimer: 'NutriGuard AI is a screening tool, not a medical diagnosis. Results are estimates from self-reported answers and do not diagnose any deficiency or disease. If you are concerned about your health, please consult a qualified healthcare professional.',
    offline: true,
  }
}

function buildRecommendations(a, groups) {
  const recs = []
  if (!groups.includes('legumes')) recs.push({
    title: 'Add affordable legumes 3-4x per week',
    text: 'Lentils, chickpeas and beans are among the cheapest sources of protein, iron and folate. Dal, chana and bean curries count.',
    tag: 'Budget protein', foods: ['Lentils (dal)', 'Chickpeas (chana)', 'Kidney beans'],
  })
  if (!groups.includes('dark_leafy')) recs.push({
    title: 'Include dark leafy greens',
    text: 'Spinach, mustard greens and other local greens are cheap, iron-rich and high in vitamin A and folate. Pair with vitamin C to improve iron absorption.',
    tag: 'Micronutrients', foods: ['Spinach', 'Mustard greens', 'Amaranth leaves'],
  })
  if (!groups.includes('fruit') || a.fruits_veg === 'rarely') recs.push({
    title: 'Add one fruit or vegetable daily',
    text: 'Seasonal, local produce is usually the most affordable. Frozen or dried fruit also counts and reduces waste.',
    tag: 'Diversity', foods: ['Banana', 'Guava', 'Seasonal citrus'],
  })
  if (!groups.includes('meat')) recs.push({
    title: 'Choose a low-cost protein source',
    text: 'Eggs, small fish, chicken and lentils are affordable, nutrient-dense protein options. Two to three times a week can help. Liver is very rich in vitamin A, so keep it occasional.',
    tag: 'Protein', foods: ['Eggs', 'Small fish', 'Chicken', 'Liver (occasional)'],
  })
  if (!groups.includes('dairy')) recs.push({
    title: 'Find a calcium source that fits your budget',
    text: 'Milk, yogurt, small fish with bones, or fortified alternatives all contribute calcium. Choose what is available locally.',
    tag: 'Calcium', foods: ['Yogurt', 'Milk', 'Small fish with bones'],
  })
  if (a.affordability !== 'never') recs.push({
    title: 'Stretch your food budget',
    text: 'Buy staples in bulk, plan meals around seasonal produce, cook in batches and reduce waste. Small, consistent changes add up.',
    tag: 'Affordability', foods: ['Bulk rice/flour', 'Seasonal vegetables', 'Dried legumes'],
  })
  if (!groups.includes('nuts')) recs.push({
    title: 'Use affordable nuts and seeds',
    text: 'Peanuts and sesame are inexpensive and add healthy fats, zinc and protein. A small handful goes a long way.',
    tag: 'Healthy fats', foods: ['Peanuts', 'Sesame', 'Sunflower seeds'],
  })
  if (recs.length < 3) recs.push({
    title: 'Keep the variety going',
    text: 'Your diet already covers many groups. Rotating foods within each group keeps nutrient intake broad over the week.',
    tag: 'Maintenance', foods: ['Rotate staples', 'Try new vegetables', 'Mix protein sources'],
  })
  return recs.slice(0, 4)
}
