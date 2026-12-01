"""Food-item questionnaire vocabulary shared by the API and the scoring engine.

The questionnaire asks how often a person eats specific foods ("how often do you
eat eggs?") rather than whether they eat an abstract "nutrient-rich group".
This module maps those answers onto:

  * the 10 food groups used by the transparent intake estimate, and
  * the 7 broad WWEIA group columns used as features by the trained models.

Keeping the table here means the API schema, the feature builder and the docs
cannot drift apart.
"""

from typing import Dict, List

# frequency answer -> days per week bucket used by the trained models (0-2)
FREQUENCY_DAYS = {"daily": 2, "most_days": 2, "weekly": 1, "rarely": 0}

FREQUENCY_LABELS = {
    "daily": "Daily",
    "most_days": "Most days",
    "weekly": "A few times a week",
    "rarely": "Rarely or never",
}

# id -> display label, questionnaire group ids, trained-model feature columns
FOOD_ITEMS: List[dict] = [
    {"id": "grains", "label": "Rice, roti, bread, maize or oats",
     "groups": ["grains"], "cols": ["fg_grains"]},
    {"id": "eggs", "label": "Eggs",
     "groups": ["meat"], "cols": ["fg_meat"]},
    {"id": "meat_chicken", "label": "Meat or chicken",
     "groups": ["meat"], "cols": ["fg_meat"]},
    {"id": "fish", "label": "Fish",
     "groups": ["meat"], "cols": ["fg_meat"]},
    {"id": "lentils_beans", "label": "Lentils, beans or chickpeas",
     "groups": ["legumes"], "cols": ["fg_legumes"]},
    {"id": "milk_yogurt", "label": "Milk, yogurt or cheese",
     "groups": ["dairy"], "cols": ["fg_dairy"]},
    {"id": "leafy_vegetables", "label": "Leafy green vegetables (spinach, mustard greens)",
     "groups": ["dark_leafy", "other_veg"], "cols": ["fg_vegetables"]},
    {"id": "orange_vegetables", "label": "Carrot, pumpkin, mango or papaya",
     "groups": ["vitamin_a", "other_veg"], "cols": ["fg_vegetables"]},
    {"id": "other_vegetables", "label": "Other vegetables (tomato, onion, okra, cabbage)",
     "groups": ["other_veg"], "cols": ["fg_vegetables"]},
    {"id": "fruit", "label": "Fruit",
     "groups": ["fruit"], "cols": ["fg_fruit"]},
    {"id": "nuts_seeds", "label": "Nuts or seeds",
     "groups": ["nuts"], "cols": ["fg_nuts"]},
    {"id": "oils_fats", "label": "Cooking oil, ghee or butter",
     "groups": ["oils"], "cols": []},
]

FOOD_ITEM_IDS = {item["id"] for item in FOOD_ITEMS}
FOOD_ITEM_GROUPS = {item["id"]: item["groups"] for item in FOOD_ITEMS}
FOOD_ITEM_COLS = {item["id"]: item["cols"] for item in FOOD_ITEMS}

# Which items feed the two coarse frequency summaries the questionnaire keeps.
FRUIT_VEG_ITEMS = ["fruit", "leafy_vegetables", "orange_vegetables", "other_vegetables"]
PROTEIN_ITEMS = ["eggs", "meat_chicken", "fish", "lentils_beans", "milk_yogurt"]


def food_groups_from_items(food_frequency: Dict[str, str]) -> List[str]:
    """Group ids implied by the foods a person actually eats."""
    groups: List[str] = []
    for item in FOOD_ITEMS:
        freq = food_frequency.get(item["id"])
        if freq and freq != "rarely":
            for group in item["groups"]:
                if group not in groups:
                    groups.append(group)
    return groups


def frequency_from_items(food_frequency: Dict[str, str], item_ids: List[str]) -> str:
    """Collapse several food items into one daily / sometimes / rarely answer."""
    values = [food_frequency.get(i) for i in item_ids]
    eaten = [v for v in values if v and v != "rarely"]
    if any(v in ("daily", "most_days") for v in eaten):
        return "daily"
    if eaten:
        return "sometimes"
    return "rarely"
