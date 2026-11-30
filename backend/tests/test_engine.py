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


class FakeModel:
    """Always returns a high probability, regardless of input."""

    def predict_proba(self, _frame):
        return np.array([[0.01, 0.99]])


class HybridScreeningTests(unittest.TestCase):
    def test_direct_score_is_primary_when_model_is_unavailable(self):
        answers = {**BASE_ANSWERS, "food_groups": ["grains", "legumes", "fruit"]}
        req = ScreeningRequest(**answers)

        with patch.object(engine, "_load_artifact", return_value=None):
            result = engine.screen(req)

        self.assertEqual(result["screen_basis"], "questionnaire_score")
        self.assertEqual(result["diversity_score"], 3)
        self.assertEqual(result["diversity_band"], "Low")
        self.assertIsNone(result["probability"])
        self.assertEqual(result["model"]["kind"], "rule_engine")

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

        with patch.object(engine, "_load_artifact", return_value=artifact):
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
        with patch.object(engine, "_load_artifact", return_value=None):
            result = engine.screen(req)

        labels = [item["label"] for item in result["nutrient_risks"]]
        for expected in ("Iron", "Folate", "Vitamin B12", "Vitamin D", "Calcium", "Vitamin A"):
            self.assertIn(expected, labels)
        b12 = next(item for item in result["nutrient_risks"] if item["label"] == "Vitamin B12")
        self.assertEqual(b12["risk"], "High")
        self.assertTrue(b12["missing_sources"])
        self.assertTrue(any("dairy" in s or "meat" in s for s in b12["missing_sources"]))
        self.assertIn("not a diagnosis", result["model"]["notes"].lower())

    def test_unknown_food_group_is_rejected(self):
        answers = {**BASE_ANSWERS, "food_groups": ["grains", "pizza"]}
        with self.assertRaises(ValidationError):
            ScreeningRequest(**answers)


if __name__ == "__main__":
    unittest.main()
