# NutriGuard AI

**Dietary-diversity and food-affordability risk screening.**
A screening estimate — **not** a medical diagnosis.

NutriGuard AI is a working full-stack screening tool. A short questionnaire is validated by a
FastAPI backend, scored directly from the food groups and affordability answers people provide,
and enriched with a secondary probability from a model trained on public NHANES data. Results
include the factors behind the band and affordable, food-group-level next steps.

The repository ships with the trained model, the cleaning report, the evaluation metrics, and the
frontend that consumes them.

---

## What it does — and does not do

| It does | It does not |
| --- | --- |
| Score the **food groups you report** into a transparent diversity score | Diagnose a vitamin or mineral deficiency |
| Include **food-affordability / food-insecurity** signals in the risk band | Diagnose disease or a medical condition |
| Add a clearly labelled **secondary model probability** | Replace a clinical assessment or blood test |
| Show the questionnaire factors that drove the result | Prescribe supplements or treatment |
| Suggest affordable foods from missing food groups | Claim clinical validation |
| Publish held-out test metrics and limitations | Claim 90% medical accuracy |

The direct score describes the person's own answers; the secondary model was trained against a
label built from food records. The claim on the website matches that label exactly:
**low dietary diversity / food-affordability risk**. No deficiency claims are made anywhere in the
product or the copy.

---

## Live demo

```bash
# 1. Backend (from the repository root)
cd backend
../.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000

# 2. Frontend (second terminal)
cd frontend
npm install
npm run dev
```

Open <http://127.0.0.1:5173>, click **Start screening**, and complete the four steps.
The landing page also includes a narrated landscape walkthrough video (branded intro, real screens, captions and outro)
with a custom pause / play control: `frontend/public/media/nutriguard-demo.mp4`.
If the API is unavailable, the frontend automatically falls back to the same transparent
questionnaire scoring; the primary score still works, the secondary probability is shown as a dash,
and the result is marked **Offline rules**.

Interactive API docs: <http://127.0.0.1:8000/docs>

Quick checks:

```bash
cd frontend && npm run lint && npm run build
cd ../backend && ../.venv/bin/python -m unittest discover -s tests -v
```

---

## Architecture

```text
frontend/  React 19 + Vite + Tailwind CSS v4
   │  POST /api/screening  (JSON questionnaire answers)
   ▼
backend/   FastAPI + Pydantic
   │  validation → direct questionnaire score → secondary model estimate → factors + recommendations
   ▼
ml/        NHANES pipeline + trained scikit-learn model + metrics
```

```text
NutriGuardAI/
  frontend/
    src/components/landing/   # white clinical landing page (data, method, model card, FAQ)
    src/components/app/       # 4-step questionnaire + results dashboard
    src/lib/api.js            # API client with timeout + graceful fallback
    src/lib/screening.js      # transparent offline questionnaire scoring
  backend/
    app/main.py               # API routes
    app/schemas.py            # request/response contract + validation
    app/services/engine.py    # direct scoring, risk bands, secondary model estimate
    app/services/mapping.py   # questionnaire → nutrient features (documented approximation)
    app/services/recommendations.py
  ml/
    nutriguard_diversity_pipeline.py   # product-aligned model (used by the API)
    nutriguard_nhanes_pipeline.py      # earlier iron-marker experiment (kept for transparency)
    outputs_diversity/                 # model, metrics, cleaning report, clean dataset
    outputs/                           # iron-marker model + metrics
  docs/
```

---

## Scoring and model

### Two layers

1. **Primary — direct questionnaire score.** The result dashboard shows the number of food groups
   selected (`0–10`), a diversity band, and a transparent risk index built from those groups plus
   affordability, access, meal frequency and symptoms. This layer is explainable without a model.
2. **Secondary — trained model estimate.** A scikit-learn model adds a population-based probability.
   It is labelled **Model probability** and never overrides the direct score's risk band.

This split keeps the demo honest: the direct score is accurate at describing the answers entered,
while the ML metrics below describe only the trained model.

### Secondary model target

**Low dietary diversity**, defined as **four or fewer of eight food groups** present in a day-1
individual food record:

`dairy · meat/poultry/fish · eggs · legumes · nuts/seeds · grains · fruit · vegetables`

This label is derived from actual foods eaten — it is not self-reported.

### Data

Public **NHANES 2005–06** files from the US CDC / National Center for Health Statistics:

| File | Role | Rows |
| --- | --- | --- |
| `DEMO_D` | Demographics and income | 10,348 |
| `DR1IFF_D` | Individual food records → label | ~68k foods |
| `FSQ_D` | Household food-security module | ~8k |

Cleaning flow: **10,348 → 9,347** with a food record → **5,862** adults aged 15+ → 4,689 train /
1,173 test (stratified 80/20). Positive rate: **36.2%**.

Food records are used **only to build the label**. Meal occasions are counted from the recall
metadata (`DR1_030Z`), not from the food groups that define the label. Model inputs are
questionnaire-collectable signals, which prevents leakage:

`age · sex · income-to-poverty ratio · household size · education · food-security score · meals per day`

### Results (held-out test set, n = 1,173)

| Model | Precision | Recall | F1 | PR-AUC | ROC-AUC |
| --- | --- | --- | --- | --- | --- |
| Rule baseline | 0.448 | 0.405 | 0.425 | — | — |
| **Logistic regression (selected)** | **0.452** | **0.767** | **0.568** | **0.568** | **0.686** |
| Random forest | 0.451 | 0.751 | 0.563 | 0.556 | 0.679 |

The threshold is tuned on training folds to favour recall, because missing an at-risk person is
costlier than a false alarm in a screening context. Metrics are produced by
`ml/nutriguard_diversity_pipeline.py` and saved to `ml/outputs_diversity/metrics.json`.

### Questionnaire → model mapping

The web form collects food-group habits, not milligrams. The backend converts habits into the
model's features:

- Food-group selections → weekly servings → approximate daily nutrient intake
  (`backend/app/services/mapping.py`). This mapping is an explicit, documented assumption.
- Affordability answer → income-to-poverty-ratio proxy.
- Affordability + meal skipping + fresh-food access → a 0–3 food-insecurity score.
- Meals per day → NHANES eating-occasion count (`4 or more` is mapped to 5).
- Education is collected directly from the form.

The diversity model uses demographics, the food-security score, and meal frequency. Nutrient mapping
is retained for the optional iron-marker model and for nutrient-adequacy style explanations.

---

## API

### `POST /api/screening`

```json
{
  "age": 31,
  "sex": "female",
  "household_size": 2,
  "education": 3,
  "meals_per_day": 2,
  "food_groups": ["grains", "legumes", "other_veg"],
  "fruits_veg": "rarely",
  "protein_frequency": "sometimes",
  "affordability": "often",
  "skip_meals": true,
  "access": "moderate",
  "symptoms": []
}
```

Response (abridged):

```json
{
  "risk_level": "High",
  "risk_score": 58,
  "diversity_score": 3,
  "diversity_band": "Low",
  "screen_basis": "questionnaire_score",
  "probability": 0.576,
  "target": "low_dietary_diversity",
  "factors": [{ "name": "Very low dietary diversity", "severity": "high", "weight": 29 }],
  "recommendations": [{ "title": "Add lentils or pulses 3-4 times a week", "tag": "Budget protein" }],
  "model": {
    "name": "NutriGuard diversity model",
    "kind": "trained_ml",
    "dataset": "NHANES 2005–06",
    "metrics": { "precision": 0.452, "recall": 0.767, "f1": 0.568, "roc_auc": 0.686 }
  },
  "disclaimer": "…screening tool, not a medical diagnosis…"
}
```

`risk_level`, `risk_score` and `diversity_score` come from questionnaire scoring. `probability`
is the trained model's separate estimate and may be `null` offline.

Other endpoints:

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Service status + whether a trained model is loaded |
| GET | `/api/model` | Model card: task, metrics, limitations |
| GET | `/api/food-groups` | Questionnaire food-group catalogue |
| GET | `/docs` | OpenAPI documentation |

Validation is strict: unknown food-group ids, out-of-range ages and invalid enums return **HTTP 422**.

---

## Reproducing the model

```bash
cd ml
# 115 MB of public NHANES files, downloaded from cdc.gov
../.venv/bin/python nutriguard_diversity_pipeline.py --download --train

# outputs_diversity/
#   metrics.json
#   nutriguard_diversity.joblib
#   cleaning_report.txt
#   clean_dataset_diversity.csv
```

The earlier iron-status experiment (ferritin / vitamin markers) can be reproduced with:

```bash
../.venv/bin/python nutriguard_nhanes_pipeline.py --download --target iron
```

Its metrics are much weaker (`ROC-AUC ≈ 0.55`), which is why the shipped product uses the
product-aligned diversity model instead of a biomarker proxy. Both are kept in the repository so the
decision is auditable.

---

## Limitations

1. **Screening, not diagnosis.** The output is a risk estimate from self-reported answers.
2. **Population mismatch.** NHANES is a US sample with fortified foods; performance in South Asia or
   other settings may differ.
3. **Single 24-hour recall.** The label is built from one day of food records and is therefore noisy.
4. **No survey weights.** Metrics describe this sample, not national prevalence.
5. **Modest performance.** ROC-AUC 0.686 is better than the rule baseline but far from clinical-grade.
   It is published deliberately rather than hidden.
6. **Approximate mapping.** Questionnaire habits are converted into model features with documented
   assumptions.
7. **No persistent storage in the demo.** Answers are used only to compute the result.

### What would improve performance honestly

More rows with the same six or seven columns will not reach 90% accuracy. With the current inputs,
the best achievable accuracy is about **0.69**, and the "always low risk" baseline is already **0.64**.
To improve the secondary model, research needs better labels and stronger, non-leaking inputs:

- **Repeated diet assessment:** 2–3 non-consecutive 24-hour recalls or several days of diet records,
  not one day.
- **Habitual intake from a separate instrument:** a food-frequency questionnaire that is not the same
  record used to create the label.
- **Richer socioeconomic features:** income components, food-assistance participation, education,
  household dependency ratio, pregnancy status, and local food-access items.
- **Population fit:** ethically collected data from the target population (for example, South Asia)
  with consent and clear inclusion criteria.
- **Honest evaluation:** keep a held-out test set, tune thresholds on training folds only, calibrate
  probabilities, and publish the final metrics.

A higher number is plausible only if the target is changed to something the questionnaire directly
measures, such as affordability risk. That requires changing the product claim to match.

---

## References

- CDC / NCHS. *National Health and Nutrition Examination Survey (NHANES), 2005–2006.*
  <https://wwwn.cdc.gov/nchs/nhanes/>
- WHO / FAO. *Minimum Dietary Diversity for Women (MDD-W).*
- FAO. *Dietary Diversity Score / Food Consumption Score guidance.*
- Coates, Swindale & Bilinsky. *Household Food Insecurity Access Scale (HFIAS).*
- UNICEF. *Nutrition and food systems.*
- Kennedy, Ballard & Dop. *Guidelines for measuring household and individual dietary diversity.*

---

## Status

- [x] Working questionnaire → validated API → direct score + secondary model → results flow
- [x] Real NHANES download, cleaning, training, held-out evaluation
- [x] Model card, published metrics, limitations, screening disclaimer
- [x] Light clinical UI with dataset, method, food guidance and FAQ sections
- [x] Offline rule-engine fallback
- [ ] Optional deployment / database persistence
- [ ] External validation on a South Asian cohort

Built by **Umar Akhtar**. Research references from WHO, FAO, UNICEF and CDC/NHANES.
Educational hackathon project — not a medical device.
