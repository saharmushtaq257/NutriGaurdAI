"""Maps questionnaire answers onto the model feature space.

The trained model expects nutrient-intake values, while the website collects
food-group habits. This module translates between them with a documented,
approximate lookup table. The conversion is an explicit assumption and is
reported as a limitation in the README.
"""

from typing import Dict, List

# Typical servings per week used to approximate daily nutrient intake.
# Values are deliberately conservative and documented so they can be reviewed.
WEEKLY_SERVINGS = {
    "grains": 14.0,
    "legumes": 4.0,
    "dairy": 5.0,
    "meat": 4.0,
    "dark_leafy": 3.0,
    "vitamin_a": 2.0,
    "other_veg": 4.0,
    "fruit": 4.0,
    "nuts": 3.0,
    "oils": 6.0,
}

FREQUENCY_MULTIPLIER = {"daily": 1.6, "sometimes": 1.0, "rarely": 0.45}

# Approximate nutrients per serving of the group (mid-point of common foods).
PER_SERVING = {
    "grains": {"kcal": 210, "protein_g": 5, "fiber_g": 2.2, "iron_mg": 1.6, "folate_mcg": 45, "b12_mcg": 0.02, "vitc_mg": 0.5, "vita_rae": 12, "calcium_mg": 20, "zinc_mg": 0.8},
    "legumes": {"kcal": 180, "protein_g": 11, "fiber_g": 8.0, "iron_mg": 3.4, "folate_mcg": 120, "b12_mcg": 0.0, "vitc_mg": 1.5, "vita_rae": 6, "calcium_mg": 45, "zinc_mg": 1.6},
    "dairy": {"kcal": 150, "protein_g": 8, "fiber_g": 0.0, "iron_mg": 0.1, "folate_mcg": 12, "b12_mcg": 1.1, "vitc_mg": 1.0, "vita_rae": 70, "calcium_mg": 290, "zinc_mg": 1.0},
    "meat": {"kcal": 190, "protein_g": 20, "fiber_g": 0.0, "iron_mg": 2.2, "folate_mcg": 8, "b12_mcg": 1.6, "vitc_mg": 0.0, "vita_rae": 40, "calcium_mg": 15, "zinc_mg": 2.6},
    "dark_leafy": {"kcal": 30, "protein_g": 2.5, "fiber_g": 2.4, "iron_mg": 2.4, "folate_mcg": 130, "b12_mcg": 0.0, "vitc_mg": 22, "vita_rae": 380, "calcium_mg": 100, "zinc_mg": 0.4},
    "vitamin_a": {"kcal": 45, "protein_g": 1.0, "fiber_g": 2.6, "iron_mg": 0.5, "folate_mcg": 22, "b12_mcg": 0.0, "vitc_mg": 9, "vita_rae": 620, "calcium_mg": 30, "zinc_mg": 0.3},
    "other_veg": {"kcal": 35, "protein_g": 1.4, "fiber_g": 2.0, "iron_mg": 0.7, "folate_mcg": 34, "b12_mcg": 0.0, "vitc_mg": 18, "vita_rae": 90, "calcium_mg": 25, "zinc_mg": 0.3},
    "fruit": {"kcal": 70, "protein_g": 0.9, "fiber_g": 2.4, "iron_mg": 0.3, "folate_mcg": 18, "b12_mcg": 0.0, "vitc_mg": 38, "vita_rae": 45, "calcium_mg": 15, "zinc_mg": 0.2},
    "nuts": {"kcal": 170, "protein_g": 6, "fiber_g": 2.6, "iron_mg": 1.6, "folate_mcg": 40, "b12_mcg": 0.0, "vitc_mg": 0.3, "vita_rae": 2, "calcium_mg": 45, "zinc_mg": 1.7},
    "oils": {"kcal": 120, "protein_g": 0.0, "fiber_g": 0.0, "iron_mg": 0.0, "folate_mcg": 0, "b12_mcg": 0.0, "vitc_mg": 0.0, "vita_rae": 30, "calcium_mg": 1, "zinc_mg": 0.0},
}

# Reference daily intakes (adult, approximate) used for adequacy ratios.
REFERENCE_INTAKE = {
    "protein_g": 46, "fiber_g": 25, "iron_mg": 10, "folate_mcg": 400,
    "b12_mcg": 2.4, "vitc_mg": 75, "vita_rae": 700, "calcium_mg": 1000, "zinc_mg": 8,
}


def estimate_intakes(food_groups: List[str], fruits_veg: str, protein_frequency: str) -> Dict[str, float]:
    """Approximate daily nutrient intake from the reported food groups."""
    totals: Dict[str, float] = {}

    for group in food_groups:
        servings_week = WEEKLY_SERVINGS.get(group, 0.0)
        if group in ("fruit",):
            servings_week *= FREQUENCY_MULTIPLIER.get(fruits_veg, 1.0)
        if group in ("meat", "legumes", "dairy"):
            servings_week *= FREQUENCY_MULTIPLIER.get(protein_frequency, 1.0)
        daily = servings_week / 7.0
        for nutrient, per_serving in PER_SERVING.get(group, {}).items():
            totals[nutrient] = totals.get(nutrient, 0.0) + per_serving * daily

    # Baselines so a very sparse diet still returns finite values.
    totals.setdefault("kcal", 0.0)
    totals.setdefault("protein_g", 0.0)

    kcal = totals["kcal"] or 1.0
    for src, dst in (("iron_mg", "iron_density"), ("fiber_g", "fiber_density"), ("protein_g", "protein_density")):
        totals[dst] = (totals.get(src, 0.0) / kcal) * 1000.0

    ratios = [
        min(1.0, totals.get(n, 0.0) / ref)
        for n, ref in REFERENCE_INTAKE.items()
        if n in totals
    ]
    totals["mar"] = sum(ratios) / len(ratios) if ratios else 0.0
    return totals


def income_ratio_from_affordability(affordability: str) -> float:
    """Affordability answer -> rough income-to-poverty-ratio proxy."""
    return {"never": 2.6, "sometimes": 1.15, "often": 0.65}.get(affordability, 1.5)
