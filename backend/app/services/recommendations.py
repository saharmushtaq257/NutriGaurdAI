"""Evidence-informed, affordability-aware food recommendations.

Recommendations are general nutrition guidance, not treatment. Food examples
are chosen to be widely available and affordable in South Asian settings,
with familiar local names where useful.
"""

from typing import Dict, List

# Each entry: tag, title, text, foods
LIBRARY: Dict[str, dict] = {
    "legumes": {
        "tag": "Budget protein",
        "title": "Add lentils or pulses 3-4 times a week",
        "text": (
            "Dal, chana and beans are among the cheapest sources of protein, iron and folate. "
            "A small bowl at lunch or dinner is enough to make a difference."
        ),
        "foods": ["Masoor dal", "Chana", "Moong dal", "Kidney beans"],
    },
    "dark_leafy": {
        "tag": "Micronutrients",
        "title": "Include dark leafy greens",
        "text": (
            "Palak, sarson ka saag and other local greens are inexpensive and rich in iron, "
            "folate and vitamin A. Pair them with lemon or another vitamin C source to help iron absorption."
        ),
        "foods": ["Palak", "Sarson ka saag", "Methi", "Amaranth leaves"],
    },
    "fruit": {
        "tag": "Diversity",
        "title": "Eat one fruit or vegetable every day",
        "text": (
            "Seasonal local produce is usually the most affordable option and reduces waste. "
            "Fresh, frozen or dried fruit all count."
        ),
        "foods": ["Banana", "Guava", "Orange", "Seasonal melon"],
    },
    "meat": {
        "tag": "Protein",
        "title": "Choose a low-cost protein source",
        "text": (
            "Eggs, small fish, chicken and lentils are affordable, nutrient-dense protein options. "
            "Two to three times a week can help improve protein and iron intake."
        ),
        "foods": ["Eggs", "Small fish", "Chicken", "Liver (occasional)"],
    },
    "dairy": {
        "tag": "Calcium",
        "title": "Find a calcium source that fits your budget",
        "text": (
            "Milk, yogurt (dahi) and small fish eaten with bones provide calcium. "
            "If dairy is costly, choose the most affordable option available locally."
        ),
        "foods": ["Dahi", "Milk", "Small fish with bones"],
    },
    "nuts": {
        "tag": "Healthy fats",
        "title": "Use affordable nuts and seeds",
        "text": (
            "Peanuts and sesame are inexpensive and add healthy fats, zinc and protein. "
            "A small handful a few times a week is enough."
        ),
        "foods": ["Peanuts", "Sesame", "Sunflower seeds"],
    },
    "affordability": {
        "tag": "Affordability",
        "title": "Stretch your food budget",
        "text": (
            "Buy staples in bulk, plan meals around seasonal produce, cook in batches and reduce waste. "
            "Small, consistent changes add up over a week."
        ),
        "foods": ["Bulk rice or flour", "Seasonal vegetables", "Dried legumes"],
    },
    "meals": {
        "tag": "Meal pattern",
        "title": "Aim for regular meals",
        "text": (
            "Eating regularly makes it easier to meet nutrient needs. If meals are limited, "
            "prioritise a staple plus a protein or legume at each meal."
        ),
        "foods": ["Roti with dal", "Rice with yogurt", "Egg with vegetables"],
    },
    "maintenance": {
        "tag": "Maintenance",
        "title": "Keep the variety going",
        "text": (
            "Your diet already covers many food groups. Rotating foods within each group "
            "keeps nutrient intake broad across the week."
        ),
        "foods": ["Rotate staples", "Try new vegetables", "Mix protein sources"],
    },
}


def build_recommendations(food_groups: List[str], affordability: str, meals_per_day: int) -> List[dict]:
    recs: List[dict] = []
    have = set(food_groups)

    for key in ("legumes", "dark_leafy", "fruit", "meat", "dairy", "nuts"):
        if key not in have:
            recs.append(LIBRARY[key])

    if affordability != "never":
        recs.append(LIBRARY["affordability"])

    if meals_per_day <= 2:
        recs.append(LIBRARY["meals"])

    if len(recs) < 3:
        recs.append(LIBRARY["maintenance"])

    # De-duplicate while preserving order, cap at four.
    seen, out = set(), []
    for r in recs:
        if r["title"] not in seen:
            seen.add(r["title"])
            out.append(r)
    return out[:4]
