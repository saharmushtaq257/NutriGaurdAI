"""Screening engine.

When the trained artifact is available, the primary screening estimate comes from
the scikit-learn model. Food-group counts and affordability answers stay visible as
transparent questionnaire context. When the API/model is unavailable, the same
rules provide an honest offline fallback.

The result is a SCREENING ESTIMATE. It is never a diagnosis.
"""

import json
import os
from pathlib import Path
from typing import Optional

from .mapping import estimate_intakes, income_ratio_from_affordability, nutrient_risks
from .recommendations import build_recommendations

DISCLAIMER = (
    "NutriGuard AI is a screening tool, not a medical diagnosis. Results are estimates "
    "from self-reported answers and do not diagnose any deficiency or disease. If you are "
    "concerned about your health, please consult a qualified healthcare professional."
)

FOOD_GROUPS = [
    {"id": "grains", "label": "Grains & staples", "example": "Rice, roti, bread, maize, oats", "nutrient": "Energy, B vitamins"},
    {"id": "legumes", "label": "Legumes & pulses", "example": "Lentils, beans, chickpeas", "nutrient": "Protein, iron, folate"},
    {"id": "dairy", "label": "Dairy", "example": "Milk, yogurt, cheese", "nutrient": "Calcium, B12"},
    {"id": "meat", "label": "Meat, fish & eggs", "example": "Chicken, fish, beef, eggs", "nutrient": "Protein, iron, B12"},
    {"id": "dark_leafy", "label": "Dark leafy greens", "example": "Spinach, mustard greens, kale", "nutrient": "Iron, vitamin A, folate"},
    {"id": "vitamin_a", "label": "Vitamin A rich fruit/veg", "example": "Carrot, pumpkin, mango, papaya", "nutrient": "Vitamin A"},
    {"id": "other_veg", "label": "Other vegetables", "example": "Tomato, onion, okra, cabbage", "nutrient": "Fiber, vitamin C"},
    {"id": "fruit", "label": "Fruit", "example": "Banana, apple, citrus, dates", "nutrient": "Vitamin C, fiber"},
    {"id": "nuts", "label": "Nuts & seeds", "example": "Peanuts, almonds, sesame", "nutrient": "Healthy fats, zinc"},
    {"id": "oils", "label": "Oils & fats", "example": "Cooking oil, ghee, butter", "nutrient": "Essential fats"},
]
GROUP_MAP = {g["id"]: g for g in FOOD_GROUPS}


def _lower_first(text: str) -> str:
    """Lowercase the first letter when a nutrient list sits mid-sentence."""
    return text[:1].lower() + text[1:]

ESSENTIAL = [
    ("legumes", "legume/pulse group"),
    ("dark_leafy", "dark leafy greens"),
    ("fruit", "fruit group"),
    ("meat", "meat/fish/egg group"),
]

MODEL_DIR = Path(os.environ.get("NUTRIGUARD_MODEL_DIR", Path(__file__).resolve().parents[3] / "ml" / "outputs"))
DIVERSITY_DIR = Path(os.environ.get(
    "NUTRIGUARD_DIVERSITY_DIR", Path(__file__).resolve().parents[3] / "ml" / "outputs_diversity"
))

# Preference order: product-aligned diversity model first, then the iron-marker model.
ARTIFACT_CANDIDATES = [
    (DIVERSITY_DIR, "nutriguard_diversity.joblib"),
    (MODEL_DIR, "nutriguard_model.joblib"),
]

_ARTIFACT = None
_ARTIFACT_LOADED = False


def _load_artifact():
    """Load the best available trained model + metrics once."""
    global _ARTIFACT, _ARTIFACT_LOADED
    if _ARTIFACT_LOADED:
        return _ARTIFACT
    _ARTIFACT_LOADED = True
    try:
        import joblib

        for directory, filename in ARTIFACT_CANDIDATES:
            model_path = directory / filename
            if not model_path.exists():
                continue
            bundle = joblib.load(model_path)
            metrics = None
            metrics_path = directory / "metrics.json"
            if metrics_path.exists():
                raw = json.loads(metrics_path.read_text())
                metrics = {k: v for k, v in raw.items() if isinstance(v, dict)}
            _ARTIFACT = {"bundle": bundle, "metrics": metrics, "path": str(model_path)}
            return _ARTIFACT
    except Exception as exc:  # pragma: no cover - defensive: never break the API
        _ARTIFACT = None
        print(f"[nutriguard] model artifact not loaded: {exc}")
    return _ARTIFACT


def _rule_score(req) -> dict:
    groups = req.food_groups
    n = len(groups)
    score = 0
    factors = []

    diversity_risk = round(max(0.0, 1 - n / len(FOOD_GROUPS)) * 42)
    score += diversity_risk

    if n <= 3:
        factors.append({
            "name": "Very low dietary diversity",
            "detail": f"Only {n} of 10 food groups eaten regularly. Low diversity is associated with lower micronutrient intake in population studies.",
            "severity": "high", "weight": diversity_risk,
        })
    elif n <= 5:
        factors.append({
            "name": "Limited dietary diversity",
            "detail": f"{n} of 10 food groups eaten regularly. Adding a few more groups would broaden nutrient coverage.",
            "severity": "medium", "weight": diversity_risk,
        })
    elif n <= 7:
        factors.append({
            "name": "Moderate dietary diversity",
            "detail": f"{n} of 10 food groups eaten regularly. A good base — a little more variety may help.",
            "severity": "low", "weight": diversity_risk,
        })
    else:
        factors.append({
            "name": "Good dietary diversity",
            "detail": f"{n} of 10 food groups eaten regularly.",
            "severity": "low", "weight": diversity_risk,
        })

    have = set(groups)
    for gid, label in ESSENTIAL:
        if gid not in have:
            score += 5
            g = GROUP_MAP[gid]
            factors.append({
                "name": f"No regular {label}",
                "detail": f"This group is a key source of {_lower_first(g['nutrient'])}. {g['example']} are affordable options.",
                "severity": "medium", "weight": 5,
            })

    if req.fruits_veg == "rarely":
        score += 10
        factors.append({"name": "Rare fruit & vegetable intake", "detail": "Eating fruits and vegetables rarely can lower vitamin, mineral and fiber intake.", "severity": "high", "weight": 10})
    elif req.fruits_veg == "sometimes":
        score += 5
        factors.append({"name": "Occasional fruit & vegetable intake", "detail": "Fruit and vegetables a few times a week — aim for daily where affordable.", "severity": "medium", "weight": 5})

    # Affordability and access are secondary context: they can shape food
    # choices, but they must not define the nutrition-risk estimate.
    if req.affordability == "often":
        score += 6
        factors.append({"name": "Food affordability pressure (secondary)", "detail": "Often unable to afford balanced meals. This can influence food choices, but it is not the main prediction.", "severity": "low", "weight": 6})
    elif req.affordability == "sometimes":
        score += 3
        factors.append({"name": "Occasional affordability pressure (secondary)", "detail": "Sometimes unable to afford balanced meals. Treated as context, not a primary signal.", "severity": "low", "weight": 3})

    if req.skip_meals:
        score += 4
        factors.append({"name": "Meals skipped due to cost (secondary)", "detail": "Skipping meals for cost or availability can reduce total intake. Used as supporting context.", "severity": "low", "weight": 4})

    if req.access == "difficult":
        score += 3
        factors.append({"name": "Limited fresh food access (secondary)", "detail": "Difficulty accessing fresh food nearby can limit food choices. Supporting context only.", "severity": "low", "weight": 3})
    elif req.access == "moderate":
        score += 1

    if req.meals_per_day <= 1:
        score += 8
        factors.append({"name": "Very low meal frequency", "detail": "One or fewer meals a day can make nutrient needs hard to meet.", "severity": "high", "weight": 8})
    elif req.meals_per_day == 2:
        score += 4
        factors.append({"name": "Low meal frequency", "detail": "Two meals a day may limit total nutrient intake.", "severity": "medium", "weight": 4})

    if req.symptoms:
        w = min(8, len(req.symptoms) * 2)
        score += w
        factors.append({
            "name": "Reported symptoms worth noting",
            "detail": f"You reported: {', '.join(req.symptoms)}. These are non-specific and not diagnostic, but can accompany poor nutritional status.",
            "severity": "medium", "weight": w,
        })

    score = max(0, min(100, int(round(score))))
    order = {"high": 0, "medium": 1, "low": 2}
    factors.sort(key=lambda f: order[f["severity"]])
    return {"risk_score": score, "factors": factors}


def _food_security_score(req) -> int:
    """Map questionnaire answers onto a 0-3 food-insecurity score (HFIAS-style)."""
    score = {"never": 0, "sometimes": 1, "often": 2}.get(req.affordability, 0)
    if req.skip_meals:
        score += 1
    if req.access == "difficult":
        score += 1
    return max(0, min(3, score))


def _ml_result(req, artifact: dict) -> Optional[dict]:
    """Run the trained model on questionnaire-derived features."""
    bundle = artifact["bundle"]
    try:
        import pandas as pd

        intakes = estimate_intakes(req.food_groups, req.fruits_veg, req.protein_frequency)
        row = {
            "age": req.age,
            "sex_female": 1 if req.sex == "female" else 0,
            "income_ratio": income_ratio_from_affordability(req.affordability),
            "household_size": req.household_size or 4,
            "education": req.education or 3,
            "food_security": _food_security_score(req),
            # Questionnaire offers "4 or more"; NHANES occasion counts centre near 5.
            "meals_per_day": 5 if req.meals_per_day >= 4 else max(1, req.meals_per_day),
            **intakes,
        }
        features = bundle.get("features", [])
        frame = pd.DataFrame([row]).reindex(columns=features)
        prob = float(bundle["model"].predict_proba(frame)[:, 1][0])
        threshold = float(bundle.get("threshold", 0.5))
        score = int(round(prob * 100))
        level = "High" if prob >= threshold else ("Moderate" if prob >= 0.5 * threshold else "Low")
        return {"probability": prob, "risk_score": score, "risk_level": level,
                "target": bundle.get("target", "low_dietary_diversity")}
    except Exception as exc:  # pragma: no cover
        print(f"[nutriguard] ML inference failed, using rules: {exc}")
        return None


def screen(req) -> dict:
    """Primary result is the trained model when available; rules remain the fallback."""
    artifact = _load_artifact()
    rule = _rule_score(req)
    ml = _ml_result(req, artifact) if artifact else None

    # Transparent questionnaire context, always shown alongside the model estimate.
    diversity_score = len(req.food_groups)
    diversity_band = "Low" if diversity_score <= 3 else ("Moderate" if diversity_score <= 6 else "Good")

    if ml:
        # The trained model drives the visible score and band.
        risk_score = ml["risk_score"]
        risk_level = ml["risk_level"]
        screen_basis = "model_estimate"
        probability = ml["probability"]
        is_diversity = ml.get("target") == "low_dietary_diversity"
        model = {
            "name": "NutriGuard diversity model" if is_diversity else "NutriGuard iron-status model",
            "version": "2.0",
            "kind": "trained_ml",
            "dataset": "NHANES 2005–06 (two 24-hour recalls)",
            "metrics": _best_metrics(artifact.get("metrics")),
            "notes": (
                "Primary early-risk estimate from the trained model. The nutrient panel "
                "estimates inadequate intake from reported foods; affordability is secondary "
                "context. Nothing here diagnoses a deficiency or disease."
            ),
        }
        target = ml["target"]
    else:
        # No model in this environment: transparent questionnaire scoring is the basis.
        risk_score = rule["risk_score"]
        risk_level = "High" if risk_score >= 60 else ("Moderate" if risk_score >= 32 else "Low")
        screen_basis = "questionnaire_score"
        probability = None
        model = {
            "name": "NutriGuard rule engine",
            "version": "1.0",
            "kind": "rule_engine",
            "dataset": "WDDS-style food groups + HFIAS-style items",
            "metrics": _best_metrics((artifact or {}).get("metrics")),
            "notes": "Transparent questionnaire scoring; no trained model available in this environment. Screening only, not a diagnosis.",
        }
        target = "low_dietary_diversity_risk"

    return {
        "risk_level": risk_level,
        "risk_score": risk_score,
        "diversity_score": diversity_score,
        "diversity_band": diversity_band,
        "screen_basis": screen_basis,
        "probability": probability,
        "target": target,
        "factors": rule["factors"],
        "nutrient_risks": nutrient_risks(req.food_groups, req.fruits_veg, req.protein_frequency),
        "recommendations": build_recommendations(req.food_groups, req.affordability, req.meals_per_day),
        "model": model,
        "disclaimer": DISCLAIMER,
    }


def _best_metrics(metrics: Optional[dict]) -> Optional[dict]:
    if not metrics:
        return None
    info = metrics.get("info") or {}
    best = metrics.get("best_model") or info.get("best_model")
    if best and best in metrics:
        m = metrics[best]
        return {k: m.get(k) for k in ("precision", "recall", "f1", "pr_auc", "roc_auc")}
    for key in ("logistic_regression", "random_forest"):
        if key in metrics:
            m = metrics[key]
            return {k: m.get(k) for k in ("precision", "recall", "f1", "pr_auc", "roc_auc")}
    return None


def model_card() -> dict:
    artifact = _load_artifact()
    return {
        "name": "NutriGuard AI screening model",
        "version": "2.0",
        "task": "Early nutritional risk screening from dietary intake patterns",
        "dataset": "NHANES 2005–06 (two 24-hour recalls, demographics, food security)",
        "trained": bool(artifact),
        "metrics": _best_metrics((artifact or {}).get("metrics")),
        "disclaimer": DISCLAIMER,
        "limitations": [
            "Screening estimate, not a diagnosis. No deficiency or disease is detected.",
            "The trained model estimates early dietary risk from demographics, affordability and meal pattern; the offline fallback uses transparent rules.",
            "Nutrient risks are intake-pattern estimates from reported food groups, not blood levels or biomarker predictions.",
            "Affordability and access are secondary context, not the main prediction.",
            "NHANES is a US sample with fortified foods; performance may differ elsewhere.",
            "Meal-frequency answers are mapped to NHANES eating-occasion counts approximately.",
            "The label averages two recall days, which reduces but does not remove day-to-day noise.",
            "Survey weights are not used, so results describe this sample, not national prevalence.",
        ],
    }
