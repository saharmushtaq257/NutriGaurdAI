"""Contract tests for the hybrid screening response."""

import unittest
from unittest.mock import patch

import numpy as np
from pydantic import ValidationError

from app.schemas import ScreeningRequest
from app.services import engine

BASE_ANSWERS = {
    "age": 30,
    "sex": "female",
    "household_size": 4,
    "education": 3,
    "meals_per_day": 3,
    "fruits_veg": "sometimes",
    "protein_frequency": "sometimes",
    "affordability": "sometimes",
    "skip_meals": False,
    "access": "moderate",
    "symptoms": [],
}

NUTRIENT_FEATURES = [
    "age", "sex_female", "education", "income_ratio", "household_size",
    "meals_per_day", "portion_g", "supplement_use", "food_security",
    "food_group_count", "fg_dairy_days", "fg_meat_days", "fg_legumes_days",
    "fg_nuts_days", "fg_grains_days", "fg_fruit_days", "fg_vegetables_days",
]


class FakeModel:
    """Always returns a high probability, regardless of input."""

    def predict_proba(self, _frame):
        return np.array([[0.01, 0.99]])


def fake_nutrient_artifact():
    """A deterministic stand-in for the trained nutrient bundle."""
    specs = {}
    for key, label in [
        ("iron_mg", "Iron"), ("folate_mcg", "Folate"), ("b12_mcg", "Vitamin B12"),
        ("vitd_mcg", "Vitamin D"), ("vitc_mg", "Vitamin C"),
        ("vita_rae", "Vitamin A"), ("b6_mg", "Vitamin B6"), ("calcium_mg", "Calcium"),
    ]:
        # Iron uses a sex-specific EAR, like the real trained bundle.
        reference = {"male": 10, "female": 11} if key == "iron_mg" else 10
        specs[key] = {
            "model": FakeModel(), "threshold": 0.5, "label": label,
            "reference": reference, "unit": "mg/day", "cycle": "d", "note": "",
        }
    return {"bundle": {"features": NUTRIENT_FEATURES, "nutrients": specs}}


class HybridScreeningTests(unittest.TestCase):
    def test_direct_score_is_primary_when_model_is_unavailable(self):
        answers = {**BASE_ANSWERS, "food_groups": ["grains", "legumes", "fruit"]}
        req = ScreeningRequest(**answers)

        with patch.object(engine, "_load_artifact", return_value=None), \
             patch.object(engine, "_load_nutrient_artifact", return_value=None):
            result = engine.screen(req)

        self.assertEqual(result["screen_basis"], "questionnaire_score")
        self.assertEqual(result["diversity_score"], 3)
        self.assertEqual(result["diversity_band"], "Low")
        self.assertIsNone(result["probability"])
        self.assertEqual(result["model"]["kind"], "rule_engine")
        self.assertEqual(result["nutrient_basis"], "intake_estimate")
        self.assertTrue(all(i["probability"] is None for i in result["nutrient_risks"]))

    def test_model_probability_drives_risk_band_when_available(self):
        answers = {
            **BASE_ANSWERS,
            "food_groups": [
                "grains", "legumes", "dairy", "meat",
                "dark_leafy", "vitamin_a", "other_veg", "fruit",
            ],
            "fruits_veg": "daily",
            "affordability": "never",
            "access": "easy",
            "meals_per_day": 4,
        }
        req = ScreeningRequest(**answers)
        artifact = {
            "bundle": {
                "features": [
                    "age", "sex_female", "income_ratio", "household_size",
                    "education", "food_security", "meals_per_day",
                ],
                "threshold": 0.47,
                "target": "low_dietary_diversity",
                "model": FakeModel(),
            },
            "metrics": {
                "logistic_regression": {
                    "precision": 0.452, "recall": 0.748, "f1": 0.564,
                    "pr_auc": 0.553, "roc_auc": 0.779,
                }
            },
        }

        with patch.object(engine, "_load_artifact", return_value=artifact), \
             patch.object(engine, "_load_nutrient_artifact", return_value=None):
            result = engine.screen(req)

        self.assertGreater(result["probability"], 0.9)
        self.assertEqual(result["model"]["kind"], "trained_ml")
        self.assertEqual(result["risk_level"], "High")
        self.assertEqual(result["risk_score"], 99)
        self.assertEqual(result["diversity_band"], "Good")
        self.assertEqual(result["screen_basis"], "model_estimate")

    def test_nutrient_panel_estimates_intake_without_biomarker_claims(self):
        answers = {
            **BASE_ANSWERS,
            "food_groups": ["grains", "legumes", "fruit"],
            "fruits_veg": "rarely",
            "protein_frequency": "rarely",
            "affordability": "often",
        }
        req = ScreeningRequest(**answers)
        with patch.object(engine, "_load_artifact", return_value=None), \
             patch.object(engine, "_load_nutrient_artifact", return_value=None):
            result = engine.screen(req)

        labels = [item["label"] for item in result["nutrient_risks"]]
        for expected in ("Iron", "Folate", "Vitamin B12", "Vitamin D", "Calcium", "Vitamin A"):
            self.assertIn(expected, labels)
        b12 = next(item for item in result["nutrient_risks"] if item["label"] == "Vitamin B12")
        self.assertEqual(b12["risk"], "High")
        self.assertTrue(b12["missing_sources"])
        self.assertTrue(any("dairy" in s or "meat" in s for s in b12["missing_sources"]))
        self.assertIn("not a diagnosis", result["model"]["notes"].lower())

    def test_trained_nutrient_models_are_primary_when_available(self):
        answers = {**BASE_ANSWERS, "food_groups": ["grains", "fruit"]}
        req = ScreeningRequest(**answers)

        with patch.object(engine, "_load_artifact", return_value=None), \
             patch.object(engine, "_load_nutrient_artifact",
                          return_value=fake_nutrient_artifact()):
            result = engine.screen(req)

        self.assertEqual(result["nutrient_basis"], "trained_nutrient_model")
        self.assertEqual(len(result["nutrient_risks"]), 8)
        for item in result["nutrient_risks"]:
            self.assertEqual(item["source"], "trained_nutrient_model")
            self.assertGreater(item["probability"], 0.9)
            self.assertIn("not a blood test", item["note"].lower())
            # Every nutrient reports a usable reference value and a readable cycle.
            self.assertGreater(item["reference"], 0)
            self.assertEqual(item["cycle"], "NHANES 2005-06")

        iron = next(i for i in result["nutrient_risks"] if i["key"] == "iron_mg")
        self.assertEqual(iron["reference"], 11)  # sex-specific EAR for a female respondent

    def test_unknown_food_group_is_rejected(self):
        answers = {**BASE_ANSWERS, "food_groups": ["grains", "pizza"]}
        with self.assertRaises(ValidationError):
            ScreeningRequest(**answers)


if __name__ == "__main__":
    unittest.main()


class FoodFrequencyQuestionnaireTests(unittest.TestCase):
    """The questionnaire asks about specific foods, not abstract nutrient groups."""

    def test_food_frequency_derives_groups_and_model_features(self):
        foods_only = {k: v for k, v in BASE_ANSWERS.items()
                      if k not in ("fruits_veg", "protein_frequency")}
        req = ScreeningRequest(**{
            **foods_only,
            "food_groups": [],
            "food_frequency": {
                "grains": "daily",
                "eggs": "daily",
                "meat_chicken": "weekly",
                "fish": "rarely",
                "lentils_beans": "rarely",
                "milk_yogurt": "rarely",
                "leafy_vegetables": "weekly",
                "fruit": "most_days",
            },
        })

        self.assertEqual(req.fruits_veg, "daily")
        self.assertIn("meat", req.food_groups)
        self.assertIn("fruit", req.food_groups)
        self.assertIn("grains", req.food_groups)
        self.assertNotIn("legumes", req.food_groups)
        self.assertNotIn("dairy", req.food_groups)

        row = engine._nutrient_feature_row(req)
        self.assertEqual(row["fg_meat_days"], 2)     # eggs daily
        self.assertEqual(row["fg_grains_days"], 2)   # grains daily
        self.assertEqual(row["fg_fruit_days"], 2)    # fruit most days
        self.assertEqual(row["fg_dairy_days"], 0)    # milk rarely
        self.assertEqual(row["fg_legumes_days"], 0)  # lentils rarely

    def test_unknown_food_item_is_ignored(self):
        req = ScreeningRequest(**{
            **BASE_ANSWERS,
            "food_frequency": {"eggs": "weekly", "pizza": "daily"},
        })
        self.assertNotIn("pizza", req.food_frequency)
        self.assertIn("meat", req.food_groups)


if __name__ == "__main__":
    unittest.main()
