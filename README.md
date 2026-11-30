# NutriGuard AI

**Early nutritional risk screening from dietary intake.**
A screening estimate — **not** a medical diagnosis.

NutriGuard AI is a working full-stack screening tool. A short questionnaire is validated by a
FastAPI backend and scored by a scikit-learn model trained on public NHANES data. The result
shows one early-risk band plus per-nutrient intake estimates (iron, folate, B12, vitamin D,
calcium and vitamin A) derived from the foods a person reports. Affordability and access are
secondary context, not the main prediction. Results include the factors behind the band and
food-based next steps.

The repository ships with the trained model, the cleaning report, the evaluation metrics, and the
frontend that consumes them.

---

## What it does — and does not do

| It does | It does not |
| --- | --- |
| Provide a **trained-model screening estimate** as the primary result | Diagnose a vitamin or mineral deficiency |
| Show **food groups you report** as transparent supporting context | Diagnose disease or a medical condition |
| Include **food-affordability / food-insecurity** signals in the model inputs | Replace a clinical assessment or blood test |
| Show the questionnaire factors that add context to the result | Prescribe supplements or treatment |
| Suggest practical foods from missing food groups | Claim clinical validation |
| Publish held-out test metrics and limitations | Claim 90% medical accuracy |

The primary estimate comes from a model trained against a label built from food records. The website
frames this as **early nutritional risk screening from dietary intake**: one overall risk band plus
per-nutrient intake estimates. No deficiency claims are made anywhere in the product or the copy.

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
If the API or trained model is unavailable, the frontend automatically falls back to transparent
questionnaire scoring; the screening still works, the model probability is shown as a dash,
and the result is marked **Offline rules**.

Interactive API docs: <http://127.0.0.1:8000/docs>

### Live verification and PDF export

- `frontend/public/system-check.html` (served at `/system-check.html`) runs three live
  checks in the browser: `/api/health`, `/api/model`, and a real `POST /api/screening`.
  All three show **PASS** when the website, API and trained model are working together.
- The result page has a **Download PDF** button (`frontend/src/lib/reportPdf.js`) that
  exports a branded report with the current risk level, model probability, screen basis,
  nutrient intake estimates, contributing factors, recommended next steps, model card and
  disclaimer. The `pdf-lib` dependency is dynamically imported, so it only loads on click.
- `nutrient_risks` in the API response are **intake-pattern estimates** from reported food
  groups (`backend/app/services/mapping.py`, mirrored in `frontend/src/lib/nutrients.js`).
  They flag possible inadequate intake against approximate adult reference values. They are
  not blood tests, not biomarker predictions and not deficiency diagnoses.
- No external AI service is used. There is no Gemini/OpenAI/Anthropic key or paid API call:
  prediction runs locally from `ml/outputs_diversity/nutriguard_diversity.joblib` inside
  our own FastAPI backend. CDC NHANES files were downloaded once for training only.

Quick checks:

```bash
cd frontend && npm run lint && npm run build
cd ../backend && ../.venv/bin/python -m unittest discover -s tests -v
```

---

## Deployment (Vercel + Render/Railway)

The frontend is static; the FastAPI service (including the joblib model) runs as a Python web service.
No database is required — the screening flow is stateless and answers are not stored.

**Frontend — Vercel**

- Framework preset: Vite; build command `npm run build`; output directory `dist`.
- Environment variable: `VITE_API_BASE=https://<your-backend-host>` (no trailing slash).

**Backend — Render / Railway**

- Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Health check path: `/api/health` (not `/health`).
- Environment variable: `NUTRIGUARD_CORS_ORIGINS=https://<your-frontend-host>.vercel.app`
  (comma-separated for multiple frontend origins). Local dev origins stay allowed by default.
- Install `requirements.txt` from `backend/`. The model artifact lives at
  `ml/outputs_diversity/`, so deploy from the repository root with that folder present.

After deployment, open the frontend and complete one screening to confirm the live model result
(`screen_basis: "model_estimate"`) and check the browser console for CORS errors.

---

## Architecture

```text
frontend/  React 19 + Vite + Tailwind CSS v4
   │  POST /api/screening  (JSON questionnaire answers)
   ▼
backend/   FastAPI + Pydantic
   │  validation → trained-model estimate (rules fallback) → transparent factors + recommendations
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
    app/services/engine.py    # model-primary screening, transparent factors, rules fallback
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

1. **Primary — trained model estimate.** The result dashboard shows the model's screening score and
   risk band, driven by a scikit-learn model trained on NHANES. The API marks this as
   `screen_basis: model_estimate`.
2. **Supporting — questionnaire context.** The number of food groups selected (`0–10`), a diversity
   band, affordability, access and meal frequency stay visible as transparent context. If the model
   or API is unavailable, these rules become the documented fallback and the result is marked
   **Offline rules**.

This split keeps the demo honest: the model estimate is clearly labelled, and the metrics below
describe only the trained model.

### Primary model target

**Low dietary diversity**, defined as an **average of four or fewer of eight food groups** across
two 24-hour recalls:

`dairy · meat/poultry/fish · eggs · legumes · nuts/seeds · grains · fruit · vegetables`

This label is derived from actual foods eaten — it is not self-reported.

### Data

Public **NHANES 2005–06** files from the US CDC / National Center for Health Statistics:

| File | Role | Rows |
| --- | --- | --- |
| `DEMO_D` | Demographics and income | 10,348 |
| `DR1IFF_D` | First 24-hour food recall | ~68k foods |
| `DR2IFF_D` | Second 24-hour food recall | ~132k foods |
| `FSQ_D` | Household food-security module | ~8k |

Cleaning flow: **10,348 → 8,429** with two recalls → **5,265** adults aged 15+ → 4,212 train /
1,053 test (stratified 80/20). Positive rate: **26.4%**.

Food records are used **only to build the label**. The two days are averaged so one unusual day
does not dominate. Meal occasions are counted from recall metadata (`DR1_030Z` / `DR2_030Z`), not
from the food groups that define the label. Model inputs are questionnaire-collectable signals,
which prevents leakage:

`age · sex · income-to-poverty ratio · household size · education · food-security score · meals per day`

### Results (held-out test set, n = 1,053)

| Model | Precision | Recall | F1 | PR-AUC | ROC-AUC |
| --- | --- | --- | --- | --- | --- |
| Rule baseline | 0.319 | 0.367 | 0.341 | — | — |
| **Logistic regression (selected)** | **0.452** | **0.748** | **0.564** | **0.553** | **0.779** |
| Random forest | 0.433 | 0.716 | 0.539 | 0.539 | 0.764 |

The threshold is tuned on training folds to favour recall while keeping precision around 0.45,
because missing an at-risk person is costlier than a false alarm in a screening context. The test
set is never used for threshold selection. Metrics are produced by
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

The diversity model uses demographics, the food-security score, and meal frequency. Food groups are
shown as supporting context and are not model inputs. Nutrient mapping is retained for the optional
iron-marker model and for nutrient-adequacy style explanations.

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
  "screen_basis": "model_estimate",
  "probability": 0.576,
  "target": "low_dietary_diversity",
  "factors": [{ "name": "Very low dietary diversity", "severity": "high", "weight": 29 }],
  "recommendations": [{ "title": "Add lentils or pulses 3-4 times a week", "tag": "Budget protein" }],
  "model": {
    "name": "NutriGuard diversity model",
    "kind": "trained_ml",
    "dataset": "NHANES 2005–06 (two 24-hour recalls)",
    "metrics": { "precision": 0.452, "recall": 0.748, "f1": 0.564, "roc_auc": 0.779 }
  },
  "disclaimer": "…screening tool, not a medical diagnosis…"
}
```

`risk_level`, `risk_score` and `probability` come from the trained model when it is available.
`diversity_score` and `diversity_band` are transparent questionnaire context. When the model is
unavailable, `screen_basis` becomes `questionnaire_score`, `risk_level`/`risk_score` come from the
rules, and `probability` is `null`.

Other endpoints:

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Service status + whether a trained model is loaded |
| GET | `/api/model` | Model card: task, metrics, limitations |
| GET | `/api/food-groups` | Questionnaire food-group catalogue (available; the current UI hard-codes the same list) |
| GET | `/docs` | OpenAPI documentation |

The website calls `POST /api/screening` when a questionnaire is submitted; `frontend/src/lib/api.js`
uses a same-origin `API_BASE` by default (Vite proxies `/api` to the backend in development), so one
public URL can serve both the app and the model. For split hosting, set `VITE_API_BASE` on the
frontend and `NUTRIGUARD_CORS_ORIGINS` on the backend.

Validation is strict: unknown food-group ids, out-of-range ages and invalid enums return **HTTP 422**.

---

## Reproducing the model

```bash
cd ml
# 199 MB of public NHANES files, downloaded from cdc.gov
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
3. **Two recall days.** The label averages two 24-hour recalls, which reduces single-day noise but
   still does not fully capture usual intake.
4. **No survey weights.** Metrics describe this sample, not national prevalence.
5. **Modest performance.** ROC-AUC 0.779 is better than the rule baseline but far from clinical-grade.
   It is published deliberately rather than hidden.
6. **Approximate mapping.** Questionnaire habits are converted into model features with documented
   assumptions.
7. **No persistent storage in the demo.** Answers are used only to compute the result.

### What would improve performance honestly

More rows with the same six or seven columns will not reach 90% accuracy. With the current inputs,
the best achievable accuracy is about **0.69**, and the "always low risk" baseline is already **0.64**.
To improve the primary model, research needs better labels and stronger, non-leaking inputs:

- **More recall days:** 3+ non-consecutive 24-hour recalls or several days of diet records, beyond
  the two days used here.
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

- [x] Working questionnaire → validated API → primary trained model + transparent context → results flow
- [x] Real NHANES download, cleaning, training, held-out evaluation
- [x] Model card, published metrics, limitations, screening disclaimer
- [x] Light clinical UI with dataset, method, food guidance and FAQ sections
- [x] Offline rule-engine fallback
- [ ] Optional deployment / database persistence
- [ ] External validation on a South Asian cohort

Built by **Umar Akhtar**. Research references from WHO, FAO, UNICEF and CDC/NHANES.
Educational hackathon project — not a medical device.
