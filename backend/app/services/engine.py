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
from typing import List, Optional

from ..foods import FOOD_ITEM_COLS, FREQUENCY_DAYS as FOOD_FREQUENCY_DAYS
from .mapping import (GROUP_LABELS, NUTRIENT_PANEL, estimate_intakes,
                      income_ratio_from_affordability, nutrient_risks)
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


# Nutrient-specific models trained on dietary intake (no biomarkers).
NUTRIENT_DIR = Path(os.environ.get(
    "NUTRIGUARD_NUTRIENT_DIR", Path(__file__).resolve().parents[3] / "ml" / "outputs_nutrients"
))
_NUTRIENT_ARTIFACT = None
_NUTRIENT_LOADED = False

# Broad WWEIA groups used by the nutrient models. Vegetables are one group in
# NHANES 2005-08, so the three vegetable checkboxes map to the same feature.
NUTRIENT_FG_COLS = [
    "fg_dairy", "fg_meat", "fg_legumes", "fg_nuts", "fg_grains", "fg_fruit", "fg_vegetables"
]
PORTION_GRAMS = {"small": 120, "medium": 220, "large": 350}
FREQUENCY_DAYS = {"daily": 2, "sometimes": 1, "rarely": 0}
NUTRIENT_PRIORITY = ["iron_mg", "b12_mcg", "vitd_mcg", "folate_mcg"]


def _load_nutrient_artifact():
    """Load nutrient-specific intake-adequacy models once."""
    global _NUTRIENT_ARTIFACT, _NUTRIENT_LOADED
    if _NUTRIENT_LOADED:
        return _NUTRIENT_ARTIFACT
    _NUTRIENT_LOADED = True
    path = NUTRIENT_DIR / "nutriguard_nutrients.joblib"
    if not path.exists():
        return None
    try:
        import joblib
        _NUTRIENT_ARTIFACT = {"bundle": joblib.load(path), "path": str(path)}
    except Exception as exc:  # pragma: no cover - defensive: never break the API
        print(f"[nutriguard] nutrient models not loaded: {exc}")
        _NUTRIENT_ARTIFACT = None
    return _NUTRIENT_ARTIFACT


def _coerce_number(value):
    """Return a float for model input, or NaN so the pipeline imputes it."""
    if value is None or value == "":
        return float("nan")
    try:
        return float(value)
    except (TypeError, ValueError):
        return float("nan")


def _nutrient_feature_row(req) -> dict:
    """Map questionnaire answers onto the nutrient model feature space."""
    groups = set(req.food_groups)
    days = {col: 0 for col in NUTRIENT_FG_COLS}

    def add(col, frequency):
        days[col] = max(days[col], FREQUENCY_DAYS.get(frequency, 1))

    if req.food_frequency:
        # Primary path: specific food items ("eggs 3x/week") map straight onto
        # the broad WWEIA group columns the models were trained on.
        for item, freq in req.food_frequency.items():
            for col in FOOD_ITEM_COLS.get(item, ()):
                days[col] = max(days[col], FOOD_FREQUENCY_DAYS.get(freq, 0))
    else:
        # Legacy path: earlier clients only sent food groups + coarse frequency.
        if "dairy" in groups:
            add("fg_dairy", req.protein_frequency)
        if "meat" in groups:
            add("fg_meat", req.protein_frequency)
        if "legumes" in groups:
            add("fg_legumes", req.protein_frequency)
        if "nuts" in groups:
            add("fg_nuts", "sometimes")
        if "grains" in groups:
            add("fg_grains", "sometimes")
        if "fruit" in groups:
            add("fg_fruit", req.fruits_veg)
        if groups & {"dark_leafy", "vitamin_a", "other_veg"}:
            add("fg_vegetables", req.fruits_veg)

    row = {
        "age": req.age,
        "sex_female": 1 if req.sex == "female" else 0,
        "education": req.education or 3,
        "income_ratio": income_ratio_from_affordability(req.affordability),
        "household_size": req.household_size or 4,
        "meals_per_day": 5 if req.meals_per_day >= 4 else max(1, req.meals_per_day),
        "portion_g": PORTION_GRAMS.get(req.portion_size, 220),
        "supplement_use": 1 if req.supplement_use else 0,
        "food_security": _food_security_score(req),
        "food_group_count": len(groups),
    }
    for col in NUTRIENT_FG_COLS:
        row[f"{col}_days"] = days[col]
    return row


# The trained bundle stores the NHANES cycle as the file suffix ("d", "e").
NHANES_CYCLE_LABELS = {"d": "NHANES 2005-06", "e": "NHANES 2007-08"}


def _nutrient_reference(spec: dict, sex: str) -> float:
    """Reference (EAR) intake. Iron, vitamin C and vitamin A are sex-specific."""
    ref = spec.get("reference")
    if isinstance(ref, dict):
        if sex in ref:
            return float(ref[sex])
        return float(ref.get("female") or next(iter(ref.values())))
    try:
        return float(ref)
    except (TypeError, ValueError):
        return 0.0


def _model_nutrient_risks(req, artifact) -> Optional[List[dict]]:
    """Use trained nutrient models when available; fall back to intake estimates."""
    try:
        import numpy as np

        bundle = artifact["bundle"]
        features = bundle.get("features", [])
        row = _nutrient_feature_row(req)
        # Plain numeric matrix keeps the deployed function free of pandas while
        # matching exactly what the sklearn pipeline saw during training.
        frame = np.array([[ _coerce_number(row.get(name)) for name in features ]],
                         dtype=float)
        fallback = {item["key"]: item for item in
                    nutrient_risks(req.food_groups, req.fruits_veg, req.protein_frequency)}
        panel_sources = {item["key"]: item for item in NUTRIENT_PANEL}
        items = []
        for key, spec in bundle["nutrients"].items():
            prob = float(spec["model"].predict_proba(frame)[:, 1][0])
            threshold = float(spec["threshold"])
            band = "High" if prob >= threshold else ("Moderate" if prob >= 0.5 * threshold else "Low")
            base = fallback.get(key, {})
            sources = [GROUP_LABELS[s] for s in panel_sources.get(key, {}).get("sources", [])
                       if s not in set(req.food_groups)]
            note = spec.get("note") or (
                "Trained model estimate of inadequate intake from your reported diet. "
                "This is not a blood test or a deficiency diagnosis."
            )
            items.append({
                "key": key,
                "label": spec["label"],
                "risk": band,
                "estimated": base.get("estimated", 0.0),
                "reference": _nutrient_reference(spec, req.sex),
                "unit": spec["unit"],
                "coverage": base.get("coverage", 0.0),
                "coverage_pct": base.get("coverage_pct", 0),
                "missing_sources": sources[:3],
                "note": note,
                "source": "trained_nutrient_model",
                "probability": round(prob, 3),
                "cycle": NHANES_CYCLE_LABELS.get(spec.get("cycle"), spec.get("cycle")),
            })
        order = {key: i for i, key in enumerate(NUTRIENT_PRIORITY)}
        items.sort(key=lambda x: (order.get(x["key"], 99), x["label"]))
        return items
    except Exception as exc:  # pragma: no cover - defensive: never break the API
        print(f"[nutriguard] nutrient model inference failed, using intake estimate: {exc}")
        return None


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
        import numpy as np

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
        frame = np.array([[ _coerce_number(row.get(name)) for name in features ]],
                         dtype=float)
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
    nutrient_artifact = _load_nutrient_artifact()
    rule = _rule_score(req)
    ml = _ml_result(req, artifact) if artifact else None
    nutrient_items = (
        _model_nutrient_risks(req, nutrient_artifact) if nutrient_artifact else None
    )
    if nutrient_items:
        nutrient_basis = "trained_nutrient_model"
    else:
        nutrient_basis = "intake_estimate"
        nutrient_items = nutrient_risks(req.food_groups, req.fruits_veg, req.protein_frequency)
        for item in nutrient_items:
            item["source"] = "intake_estimate"
            item["probability"] = None
            item["cycle"] = None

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
                "Nutrient-specific trained models are the primary screening output. The overall "
                "dietary-diversity band below is secondary context. Nutrient risk is an estimate "
                "of inadequate dietary intake, not a blood test or deficiency diagnosis. "
                "Affordability is secondary context."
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
        "nutrient_risks": nutrient_items,
        "nutrient_basis": nutrient_basis,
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
    nutrient_artifact = _load_nutrient_artifact()
    nutrient_bundle = (nutrient_artifact or {}).get("bundle") or {}
    nutrient_models = nutrient_bundle.get("nutrients") or {}
    return {
        "name": "NutriGuard AI nutrient screening models",
        "version": "3.0",
        "task": "Nutrient-specific inadequate-intake screening from reported dietary intake",
        "dataset": "NHANES 2005–06 (iron, folate, B12, vitamin C, vitamin A, B6) and 2007–08 (vitamin D, calcium); two 24-hour recalls",
        "trained": bool(artifact),
        "metrics": _best_metrics((artifact or {}).get("metrics")),
        "nutrient_models_loaded": bool(nutrient_models),
        "nutrient_count": len(nutrient_models),
        "nutrient_metrics": nutrient_bundle.get("metrics") or {
            key: spec.get("metrics") for key, spec in nutrient_models.items() if spec.get("metrics")
        },
        "disclaimer": DISCLAIMER,
        "limitations": [
            "Screening estimate, not a diagnosis. No deficiency or disease is detected.",
            "Eight locally trained logistic-regression models estimate INADEQUATE DIETARY INTAKE risk per nutrient; they do not predict blood levels or biomarkers.",
            "Labels come from the average of two 24-hour dietary recalls compared with EAR / adult reference intake, not from lab tests.",
            "Vitamin D and calcium use NHANES 2007–08 because the 2005–06 total nutrient files do not contain vitamin D intake.",
            "Vitamin D dietary intake alone is below the reference for most people; sunlight, medication and medical conditions are not captured, so discrimination is modest (ROC-AUC ~0.66).",
            "B12 and B6 models have weaker precision on this sample; treat their bands as weak signals, not reliable classifications.",
            "Affordability and access are secondary context, not the main prediction.",
            "NHANES is a US sample with fortified foods; performance may differ elsewhere, including Pakistan.",
            "Questionnaire answers (food groups, frequency, portion, supplements) are mapped approximately onto NHANES food-group features.",
            "Survey weights are not used, so results describe this sample, not national prevalence.",
        ],
    }
