"""Guards the temporal external-validation artifact.

The models are bragged about in the README and on the landing page, so the
numbers behind that claim must be regenerable and stable.
"""

import json
import unittest
from pathlib import Path

ARTIFACT = Path(__file__).resolve().parents[2] / "ml" / "outputs_nutrients" / "external_validation.json"


class ExternalValidationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        if not ARTIFACT.exists():
            raise unittest.SkipTest("run: ml/nutriguard_nutrient_pipeline.py --validate")
        cls.data = json.loads(ARTIFACT.read_text())

    def test_covers_the_seven_validatable_nutrients(self):
        self.assertEqual(
            set(self.data["results"]),
            {"iron_mg", "folate_mcg", "b12_mcg", "vitc_mg", "vita_rae", "b6_mg", "calcium_mg"},
        )

    def test_vitamin_d_is_absent_because_2005_06_has_no_intake_variable(self):
        self.assertNotIn("vitd_mcg", self.data["results"])

    def test_each_score_is_cross_cycle_not_internal(self):
        for key, entries in self.data["results"].items():
            m = entries[0]
            self.assertNotEqual(m["source_cycle"], m["validation_cycle"], key)
            self.assertGreater(m["n"], 1000, key)

    def test_ranking_still_holds_on_the_unseen_cycle(self):
        for key, entries in self.data["results"].items():
            self.assertGreaterEqual(entries[0]["roc_auc"], 0.70, key)

    def test_protocol_says_frozen_no_retraining(self):
        self.assertIn("without retraining", self.data["protocol"])


if __name__ == "__main__":
    unittest.main()
