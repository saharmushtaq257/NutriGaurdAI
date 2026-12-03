# NutriGuard AI

**Nutrient-specific early nutrition screening from reported dietary intake.**
A screening estimate — **not** a medical diagnosis.

NutriGuard AI is a working full-stack screening tool. A short questionnaire is validated by a
FastAPI backend and scored by **eight locally trained scikit-learn models**, one per nutrient:
**iron, folate, vitamin B12, vitamin D, vitamin C, vitamin A, vitamin B6 and calcium**. Each model
estimates the risk of **inadequate dietary intake** from the specific foods a person eats, how
often, portion size, supplement use and basic demographics. The questionnaire asks about foods
("how often do you eat eggs?") — never "do you eat nutrient-rich foods?" — and those answers are
converted into the model's food-group features. Labels come from the average of two 24-hour NHANES
dietary recalls compared with EAR / adult reference intake — **never** from blood tests or
biomarkers. The overall dietary-diversity band and affordability are secondary context.

The repository ships with the trained models, the pipelines that produced them, the held-out
evaluation metrics, and the frontend that consumes them.

---

## Team

**Team NutriGuard** — a three-person hackathon team.

| Member | Contribution |
| --- | --- |
| **Umar Akhtar** | Frontend, backend, AI/ML pipeline, training and evaluation, deployment, end-to-end verification |
| **Sahar Mushtaq** | Research, questionnaire design and wording review, final 1-minute demo video |
| **Khizar** | Dataset review, side analysis, brief consistency checks |

`PROJECT_BRIEF.md` is the frozen one-page source of truth; any change to scope needs agreement from
all three members.

---

## What it does — and does not do

| It does | It does not |
| --- | --- |
| Show **one trained model per nutrient** as the primary result | Diagnose a vitamin or mineral deficiency |
| Estimate risk of **inadequate dietary intake** from what people eat | Predict blood levels or any biomarker |
| Explain results with the foods eaten, frequency, portion and supplement use | Diagnose disease or a medical condition |
| Show overall dietary diversity as **secondary context** | Replace a clinical assessment or blood test |
| Suggest practical, evidence-informed foods | Prescribe supplements or treatment |
| Publish held-out test metrics and limitations | Claim clinical validation or 90% accuracy |

Every nutrient card carries the disclaimer: *intake screening only — not a blood test and not a
deficiency diagnosis.*

---

## Evaluation (summary)

**Task.** For each of eight nutrients, predict whether a person's two-day average dietary intake is
below the Estimated Average Requirement (EAR). The label is built from food recall data only.

**Primary metric.** ROC-AUC for ranking people by inadequacy risk, with PR-AUC, precision, recall and
F1 reported at the shipped operating threshold. ROC-AUC measures whether the model ranks a
below-EAR person above an adequate person; 0.50 is the no-information baseline.

**How it is measured.** One deterministic 80/20 stratified holdout split (`random_state=42`). The
threshold is chosen only from 5-fold cross-validated out-of-fold training probabilities (max F2,
precision ≥ 0.35); the test set is scored once and never used for tuning. Full protocol, seeds and
code are in [How the models are trained](#how-the-models-are-trained).

**Results.** Held-out ROC-AUC ranges from **0.664** (vitamin D) to **0.786** (vitamin B6); seven of
eight are at or above 0.73. The 2005–06 models were then frozen and applied without retraining to the
independently collected 2007–08 survey: **7 of 8 kept ROC-AUC 0.721–0.795**. Vitamin D cannot be
validated this way because 2005–06 has no dietary vitamin D variable. Full table under
[External (temporal) validation](#external-temporal-validation).

**What the result means.** The models provide a useful *ranking signal* for dietary screening, not a
diagnosis or a blood-level estimate. A high score means "this diet looks low in this nutrient and is
worth a conversation", not "this person is deficient".

**When the result stops being useful.** It is not validated on a South Asian or Pakistani
population; NHANES is a US sample with fortified foods. It does not capture malabsorption, medical
conditions, pregnancy, medication interactions or sunlight. Vitamin D and B12 discriminate weakly.
Self-reported intake and the coarse portion proxy add error. Do not use it as a stand-alone
clinical decision, and do not use it to rule out a deficiency.

---

## Who benefits, and who could be harmed

**Who benefits.**

- Community health workers and primary-care teams who need a fast, food-based first screen before a
  referral or a more expensive assessment.
- Students and researchers who need a transparent, reproducible dietary-risk pipeline built on
  public data.
- People who want early, practical feedback about the variety of foods they eat — without a blood
  test or a clinical appointment.

**Who could be harmed, and how we reduce that risk.**

- **False reassurance.** A high-intake result does not rule out a deficiency caused by
  malabsorption, illness, pregnancy or medication. The UI and PDF say this explicitly and never say
  "you are not deficient".
- **Anxiety or unnecessary referral.** A high-risk band could worry someone or trigger an unneeded
  clinic visit. Every result is framed as a screening estimate and suggests a qualified
  professional for concerns.
- **Supplement overuse.** The tool recommends foods, never supplement doses, and warns against
  self-prescribing.
- **Population mismatch.** A US-trained model may be wrong for South Asian diets and food
  fortification patterns. This is stated in the app, README and model card, and cross-population
  validation is the top item for the next month.
- **Stigma or blame.** Results are phrased as diet patterns to improve, not personal failure, and
  affordability is treated as context rather than a risk label.
- **Eating disorders and vulnerable groups.** A food-frequency questionnaire can be distressing for
  some people; the tool is not designed for clinical eating-disorder care. It is also not intended
  for children, pregnancy or people managing a diagnosed condition without clinician involvement.
- **Privacy.** Answers are processed in memory to produce the result. No account, name, email or
  persistent storage is used.

---

## Requirements traceability

A quick map from the project brief to the implementation, so a reviewer can check each claim.

| Brief requirement | How it is implemented | Where |
| --- | --- | --- |
| Main objective is **nutrient inadequacy risk from dietary intake** — not food insecurity or affordability | The primary result is eight per-nutrient models. Diversity and affordability are secondary context only | `backend/app/services/engine.py`, `frontend/src/components/app/ResultsView.jsx` |
| Assess **dietary intake, food patterns, portion size, supplement use** | Food-frequency questionnaire → broad food-group features + portion grams + supplement flag | `backend/app/foods.py`, `backend/app/services/engine.py` |
| **No blood tests or biomarkers as inputs** | Training labels come from `DR1TOT`/`DR2TOT` nutrient intake only; no lab files are downloaded | `ml/nutriguard_nutrient_pipeline.py` |
| Identify **inadequacy risk, not clinical deficiency** | Every screen repeats the disclaimer; no deficiency language in results | `README.md`, PDF report, UI copy |
| Dataset: **NHANES 2005–06** dietary files merged on `SEQN` | `DEMO_D`, `DR1IFF_D`/`DR2IFF_D`, `DR1TOT_D`/`DR2TOT_D`, `DSQ1_D` (and `FSQ_D` as context) | `ml/nutriguard_nutrient_pipeline.py` |
| **EAR-based adequacy labels** | `y = 1` when the two-recall average is below the sex-specific EAR / adult reference | `ml/nutriguard_nutrient_pipeline.py` |
| **One day is not habitual intake** — repeated recalls | Two reliable recalls (`DR1DRSTZ == 1` and `DR2DRSTZ == 1`) are averaged | `ml/nutriguard_nutrient_pipeline.py` |
| Features must be **collectable by the questionnaire** | Every model feature has a matching question; mapping documented above | `backend/app/foods.py`, this README |
| **Nutrient targets**: iron, B12, vitamin D, folate, vitamin C, vitamin A, B6, calcium | One model per nutrient, metrics published | `ml/outputs_nutrients/metrics.json` |
| Questionnaire asks **about foods people eat** | 12 food items × 4 frequency answers, not nutrient questions | `frontend/src/components/app/ScreeningFlow.jsx` |
| Explain **contributing dietary patterns** | Factors are generated from missing food groups and frequency | `backend/app/services/engine.py` |
| **Food-based recommendations** | Recommendations name specific foods, not supplements | `backend/app/services/recommendations.py` |

Two documented deviations from the brief:

1. **Vitamin D and calcium use NHANES 2007–08**, because the 2005–06 total nutrient files do not
   contain vitamin D intake. This is stated in the model table and the model card.
2. **Food-security answers are still collected** (the brief says the project is not *primarily*
   about food insecurity). They feed an income-ratio proxy and a context score, and are labelled
   optional supporting context in the UI.

---

## Demo video (1 minute) — produced by Sahar

Sahar Mushtaq recorded the final **1-minute walkthrough video** (1:18) and it plays on the landing
page under **Product tour**.

- Source recording: <https://www.loom.com/share/335bcc00a2c2417e8b9e1480a4be05df>
- Shipped as a local file, so the page needs no third-party embed and works offline:
  `frontend/public/loom-video.mp4` (1920×794, H.264/AAC, 12.9 MB) with poster
  `frontend/public/media/loom-video-poster.jpg`.
- `frontend/src/components/landing/DemoVideo.jsx` points at them via `DEMO_VIDEO` / `DEMO_POSTER`.
  To replace the video, overwrite those two files — no code change needed.

The recording follows this path:

1. **Answer a few questions** — how often you eat 12 everyday foods, portion size, supplements.
2. **See how the model thinks** — the live API turns those answers into the food-group features the
   models were trained on and returns eight per-nutrient risk estimates.
3. **Get practical next steps** — the risk bands, the model probabilities, and food-based ideas,
   with the "screening, not diagnosis" disclaimer on screen.

**60-second shot list (the spec the video follows).**

| Time | On screen | Say (roughly) |
| --- | --- | --- |
| 0:00–0:08 | Landing hero → "Start free screening" | "Most nutrient gaps don't show up as symptoms. NutriGuard screens for them from what you eat." |
| 0:08–0:22 | Step 1 *About you* → Step 2 *Foods you eat* (tap Daily / Weekly / Rarely on rice, eggs, lentils, milk…) | "We ask about real foods, not milligrams. Answer at least six." |
| 0:22–0:32 | Step 3 *Diet pattern* (portion size, supplements) → Step 4 *Optional context* | "Portion size and supplements refine the estimate. This step is optional context." |
| 0:32–0:38 | *Review* → click "Get my result" | "The backend converts the answers into the model's features." |
| 0:38–0:52 | Result screen: the eight nutrient cards (iron, B12, D… with HIGH/MEDIUM, % of reference, model %) | "Eight models, one per nutrient. Vitamin C is our strongest at 0.79 ROC-AUC; vitamin D is weak and we say so." |
| 0:52–0:60 | "Download PDF" → the PDF pages | "It's a screening estimate, not a diagnosis — and it downloads as a report." |

Rules for the recording: say **"not a diagnosis"** at least twice, show only the current
food-frequency flow (the old "risk index 48" screen no longer exists), and keep the demo on the
production build so nothing stalls on camera.

If a re-record is needed, keep the same file name so nothing else changes:

```bash
frontend/public/media/nutriguard-demo.mp4          # local fallback clip
frontend/public/media/nutriguard-demo-poster.jpg   # poster frame
```

---

## Final submission video (3:26) — recorded by Sahar

The final Devpost walkthrough is recorded and stored outside the web build at
`video-source/nutriguard-final-3min.mp4` (gitignored) so the 197 MB source is never committed or
copied into `dist/`. It is **3:26, 2304×1440, 30 fps, H.264/AAC, 197 MB** and follows the 4-link
script in [`VIDEO_SCRIPT.md`](VIDEO_SCRIPT.md):

1. Home page → full screening → eight nutrient results → PDF report.
2. `technical.html` → dataset, labels, features, training, metrics, external validation.
3. `system-check.html` → the three live checks pass 3/3.
4. `/api/health` → live backend status and loaded models.

**YouTube link:** <https://youtu.be/v-Md8HghPc8> — "NutriGuard AI | AI-Powered Nutritional Risk
Screening | Full Project Demo".

> The 197 MB source file is ignored by git (GitHub rejects files over 100 MB). Only the YouTube
> link should go into the Devpost submission; the 1-minute clip on the landing page stays as the
> lightweight product tour.

**Recording rules that were followed:** 1920×1080 window, browser zoom 100%, no real name or email,
"screening, not diagnosis" said twice, and the live checks are shown, not a mock-up.

---

## Live links

| What | URL | Status |
| --- | --- | --- |
| App | <https://nutriguard-ai-kappa.vercel.app> | 200 OK, models loaded |
| 3-check proof page | <https://nutriguard-ai-kappa.vercel.app/system-check.html> | 3/3 PASS |
| Technical walkthrough page | <https://nutriguard-ai-kappa.vercel.app/technical.html> | Dataset → models → live API, 3/3 PASS |
| API health | <https://nutriguard-ai-kappa.vercel.app/api/health> | `trained_model_loaded: true` |
| API docs | <https://nutriguard-ai-kappa.vercel.app/docs> | OpenAPI |
| Demo video (Sahar, 1:18) | <https://www.loom.com/share/335bcc00a2c2417e8b9e1480a4be05df> | Product tour, served locally on the landing page |
| Full walkthrough (3:26) | <https://youtu.be/v-Md8HghPc8> | Dataset → models → live checks, recorded by Sahar |

**Hosting:** free **Vercel Hobby** deployment with no card attached. The React frontend is static and
the FastAPI service runs as a Python serverless function at `api/index.py` (region `sin1`). The eight
joblib models are bundled with the function, so there is no separate backend server, tunnel or
database to keep alive. The link above is permanent for the hackathon.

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

**For demos, recordings and tunnels, serve the production build instead:**

```bash
cd frontend
npm run build
npm run preview -- --port 5173 --host 127.0.0.1
```

The dev server compiles dependencies on demand, which can time out over a slow link or a tunnel
(the PDF engine especially). `vite preview` serves pre-built files, so nothing is compiled while
a visitor waits.

Open <http://127.0.0.1:5173>, click **Start screening**, and complete the five steps. The
questionnaire asks how often you eat specific foods, then typical portion size and supplement
use, with an optional context step. The landing page's **Product tour** embeds Sahar's recording —
see [Demo video](#demo-video-1-minute--produced-by-sahar).

If the API or trained models are unavailable, the frontend falls back to transparent intake
estimates and questionnaire rules, marks the result **Offline rules**, and shows `probability: null`.

Interactive API docs: <http://127.0.0.1:8000/docs>

### Live verification and PDF export

- `frontend/public/system-check.html` (served at `/system-check.html`) runs three live checks:
  `/api/health`, `/api/model`, and a real `POST /api/screening`. All three show **PASS** only when
  the eight nutrient models are loaded and the end-to-end response uses them.
- **Download PDF** (`frontend/src/lib/reportPdf.js`) exports a branded report with the nutrient
  panel first, per-nutrient model basis and probability, secondary diversity context, contributing
  factors, food-based next steps and the disclaimer. `pdf-lib` loads in a separate chunk that is
  warmed as soon as the results screen mounts, so the click has nothing left to fetch; if it still
  fails, the page shows a retry banner instead of a silent error.
- No external AI service is used. There is no Gemini/OpenAI/Anthropic key or paid API call: all
  models run locally from `ml/outputs_nutrients/` inside our own FastAPI backend. CDC NHANES files
  were downloaded once for training only.

Quick checks:

```bash
cd frontend && npm run lint && npm run build
cd ../backend && ../.venv/bin/python -m unittest discover -s tests -v
```

---

## Deployment (Vercel, free — no card)

The whole app is one **Vercel Hobby** deployment: the React frontend is built statically, and the
FastAPI service runs as a Python serverless function. No database, no separate backend host and no
card are required. The screening flow is stateless and answers are not stored.

**How it is wired**

- `vercel.json` — build command `cd frontend && npm run build`, output `frontend/dist`.
- `api/index.py` — exports the existing FastAPI `app`; Vercel serves it as ASGI.
- `requirements.txt` — FastAPI, Pydantic, NumPy, scikit-learn and joblib, pinned to the training
  versions.
- `functions["api/index.py"].includeFiles` — bundles `ml/outputs_nutrients/` and
  `ml/outputs_diversity/` with the function so the joblib models are available at `/var/task`.
- Rewrites send `/api/*`, `/docs`, `/openapi.json` and `/redoc` to the function; everything else is
  served from `frontend/dist`.
- `frontend/src/lib/api.js` is same-origin by default, so no `VITE_API_BASE` or CORS setup is
  needed in production.

**Redeploy**

```bash
npm --prefix frontend ci          # reproduce the exact frontend install
npm --prefix frontend run build   # optional local check
npx vercel@latest deploy --prod --yes --archive=tgz
```

After deploying, open `/system-check.html` and confirm **3/3 PASS**, then run one screening and
confirm `nutrient_basis: "trained_nutrient_model"` with eight nutrient items.

**Live URL:** <https://nutriguard-ai-kappa.vercel.app>

---

## Architecture

```text
frontend/  React 19 + Vite + Tailwind CSS v4
    │  POST /api/screening  (JSON questionnaire answers)
    ▼
backend/   FastAPI + Pydantic
    │  validation → 8 nutrient models (primary) + diversity model (secondary)
    │            → transparent factors + recommendations
    ▼
ml/        NHANES pipelines + trained scikit-learn models + metrics
```

```text
NutriGuardAI/
  frontend/
    src/components/landing/   # clinical landing page (data, method, model card, FAQ)
    src/components/app/       # 5-step food-frequency questionnaire + nutrient-first results
    src/lib/api.js            # API client with timeout + graceful fallback
    src/lib/screening.js      # transparent offline fallback
    src/lib/nutrients.js      # offline intake estimator (mirrors backend mapping.py)
    src/lib/reportPdf.js      # nutrient-first PDF report
  backend/
    app/main.py               # API routes
    app/schemas.py            # request/response contract + validation
    app/services/engine.py    # nutrient models primary, diversity secondary, rules fallback
    app/services/mapping.py   # questionnaire → intake estimates (documented approximation)
    app/services/recommendations.py
  ml/
    nutriguard_nutrient_pipeline.py    # PRIMARY: 8 nutrient intake-adequacy models
    nutriguard_diversity_pipeline.py   # secondary overall-diversity model
    nutriguard_nhanes_pipeline.py      # earlier biomarker experiment (research only)
    nhanes_raw/                        # downloaded CDC XPT files
    outputs_nutrients/                 # nutrient models + metrics.json
    outputs_diversity/                 # diversity model + metrics + cleaning report
    outputs/                           # old iron-marker experiment
```

---

## Model and data

### Eight nutrient-specific models

Each model is a logistic regression with median imputation and standard scaling, trained on NHANES
adults aged 19–80 with **two reliable 24-hour recalls**. The label is `1` when the averaged daily
intake of that nutrient is **below the EAR / adult reference value**, and `0` otherwise. No
biomarker, blood test or disease outcome is used anywhere in training.

| Nutrient | NHANES cycle | Reference used | Positive rate | Precision | Recall | F1 | ROC-AUC |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Iron | 2005–06 | EAR 10/11 mg (sex-specific) | 0.260 | 0.361 | 0.943 | 0.522 | 0.773 |
| Folate | 2005–06 | EAR 320 µg DFE | 0.396 | 0.433 | 0.978 | 0.600 | 0.762 |
| Vitamin B12 | 2005–06 | EAR 2.0 µg | 0.141 | 0.326 | 0.400 | 0.359 | 0.739 |
| Vitamin C | 2005–06 | EAR 75/60 mg (sex-specific) | 0.470 | 0.483 | 0.990 | 0.649 | 0.785 |
| Vitamin A | 2005–06 | EAR 625/500 µg RAE | 0.552 | 0.557 | 1.000 | 0.715 | 0.731 |
| Vitamin B6 | 2005–06 | EAR 1.1 mg | 0.168 | 0.341 | 0.654 | 0.448 | 0.786 |
| Vitamin D | 2007–08 | RDA/AI 10 µg (no EAR) | 0.930 | 0.930 | 0.996 | 0.962 | 0.664 |
| Calcium | 2007–08 | EAR 800 mg (approx.) | 0.514 | 0.555 | 0.970 | 0.706 | 0.745 |

Thresholds are tuned on training folds to favour recall while keeping precision reasonable; the
held-out test set is never used for threshold selection. Full metrics (PR-AUC and confusion
matrices included) are in `ml/outputs_nutrients/metrics.json`.

**Why two cycles:** NHANES 2005–06 total nutrient files do not contain vitamin D intake. The
2007–08 (`E`) cycle does, so vitamin D and calcium are trained there. Vitamin D's high positive
rate is expected — very few people reach 10 µg/day from food alone — and its low ROC-AUC (0.664)
means the model discriminates weakly. It must be read as a rough flag, not a classification.

### How the models are trained

Everything below is implemented in `ml/nutriguard_nutrient_pipeline.py` and reproducible with one
command.

**Cohort.** Participants are kept only if they have **two reliable 24-hour recalls**
(`DR1DRSTZ == 1` and `DR2DRSTZ == 1`) and are aged **19–80**. Files are merged on `SEQN` with an
inner join, so a participant must appear in the demographics, both recall totals and both recall
food files.

| Cycle | Modelling cohort | Used for |
| --- | --- | --- |
| 2005–06 (`D`) | 4,050 adults | iron, folate, B12, vitamin C, vitamin A, vitamin B6 |
| 2007–08 (`E`) | 4,791 adults | vitamin D, calcium |

**Label.** For each nutrient, `intake = mean(DR1T<nutrient>, DR2T<nutrient>)` across the two recalls,
then

```
y = 1   if intake < EAR / adult reference
y = 0   otherwise
```

Sex-specific references are applied per participant (iron 10 mg male / 11 mg female, vitamin C
75/60 mg, vitamin A 625/500 µg RAE); the rest use the adult EAR. Averaging two days is deliberate —
a single 24-hour recall is not habitual intake.

**Features (17 per participant).**

| Group | Features |
| --- | --- |
| Demographics | `age`, `sex_female`, `education`, `income_ratio` (clipped 0–5), `household_size` |
| Intake pattern | `meals_per_day` (mean of both recalls, 1–6), `portion_g` (mean grams per food, clipped 30–1000), `supplement_use` (0/1 from `DSQ1_D`) |
| Food groups | seven `fg_*_days` features (`dairy`, `meat`, `legumes`, `nuts`, `grains`, `fruit`, `vegetables`), each 0–2 (sum of the two recalls: eaten on 0, 1 or both days) |
| Context | `food_security` (0–3 household score), `food_group_count` |

These are exactly the features the questionnaire can produce, so the model is never asked to infer
something the form cannot collect. Food groups are model *inputs* and never part of a label, which
prevents leakage.

**Pipeline.** Median imputation → standard scaling → logistic regression
(`class_weight="balanced"`, `C=0.5`, `max_iter=2000`). Imputation and scaling are fitted inside a
scikit-learn `Pipeline` on the training split only, so no test information leaks into the transform.

**Evaluation protocol.**

- 80/20 **stratified** train/test split, `random_state=42` (one deterministic split, never re-drawn).
- Threshold chosen from **5-fold stratified cross-validated out-of-fold probabilities on the
  training split only** — the held-out test set is never used to pick a threshold.
- `best_threshold` maximises the **F2 score** (recall-weighted) over thresholds 0.05–0.95, subject to
  precision ≥ 0.35, because in screening a missed at-risk person costs more than an extra flag.
- Reported metrics (precision, recall, F1, PR-AUC, ROC-AUC, confusion matrix) are computed once on
  the untouched test set and written to `ml/outputs_nutrients/metrics.json`.
- No hyper-parameter search, no external data, no pre-trained model, no cloud AI call.

**Versions used for the shipped models.**

| Layer | Version |
| --- | --- |
| Python | 3.14 (`.venv`) |
| scikit-learn | 1.9.1 |
| NumPy / pandas | 2.5.5 / 3.1.1 |
| FastAPI / Pydantic | 0.165.0 / 2.14.4 |
| React / Vite | 19.3 / 8.4 |
| Tailwind CSS | 4.3 |

Artifacts: `ml/outputs_nutrients/nutriguard_nutrients.joblib` (all eight pipelines, references,
feature order and thresholds) and `metrics.json`. The backend loads the bundle at startup and
rebuilds the same feature row, in the same order, for every request.

### External (temporal) validation

The metrics above come from a random split of the *same* survey cycles — participants are unseen,
but the survey, food coding and population are the same. To check that the models travel, the
**frozen pipelines and thresholds are applied, without any retraining, to the other NHANES cycle**,
with labels rebuilt from that cycle's own two 24-hour recalls.

This is real external validation in the temporal sense: an independently collected survey round,
different participants, no overlap with training. Reproduce it with:

```bash
cd ml && ../.venv/bin/python nutriguard_nutrient_pipeline.py --validate
# writes outputs_nutrients/external_validation.json
```

| Nutrient | Trained on | Validated on | n | ROC-AUC (internal → external) | Recall | Precision |
| --- | --- | --- | --- | --- | --- | --- |
| Iron | 2005–06 | 2007–08 | 4,791 | 0.773 → **0.765** | 0.915 | 0.413 |
| Folate | 2005–06 | 2007–08 | 4,791 | 0.762 → **0.753** | 0.976 | 0.468 |
| Vitamin B12 | 2005–06 | 2007–08 | 4,791 | 0.739 → **0.733** | 0.484 | 0.311 |
| Vitamin C | 2005–06 | 2007–08 | 4,791 | 0.785 → **0.767** | 0.988 | 0.504 |
| Vitamin A | 2005–06 | 2007–08 | 4,791 | 0.731 → **0.721** | 0.998 | 0.565 |
| Vitamin B6 | 2005–06 | 2007–08 | 4,791 | 0.786 → **0.795** | 0.750 | 0.363 |
| Calcium | 2007–08 | 2005–06 | 4,050 | 0.745 → **0.784** | 0.972 | 0.551 |
| Vitamin D | 2007–08 | — | — | 0.664 | — | — |

**What this shows.** Seven of the eight models keep almost all of their ranking ability on a survey
collected two years later — the largest drop is vitamin C (0.785 → 0.767), and B6 and calcium
actually score slightly higher. Thresholds also transfer: recall stays above 0.90 for six models.

**What it still does not show.** Vitamin D cannot be validated this way, because NHANES 2005–06 has
no dietary vitamin D variable. And both cycles are *US* samples with fortified foods, so this is
temporal generalisation, **not** cross-population validation. A Pakistani/South Asian cohort is
still required before claiming the model works there — see Limitations.

### Files used

| File | Role |
| --- | --- |
| `DEMO_D` / `DEMO_E` | Age, sex, education, income-to-poverty ratio, household size |
| `DR1IFF_D` / `DR2IFF_D`, `DR1IFF_E` / `DR2IFF_E` | Food groups, eating occasions, portion grams |
| `DR1TOT_D` / `DR2TOT_D`, `DR1TOT_E` / `DR2TOT_E` | Nutrient intakes used to build the labels |
| `FSQ_D` / `FSQ_E` | Food-security module (secondary context) |
| `DSQ1_D` | Supplement use (2005–06 only; set to 0 for 2007–08) |

All files are merged on `SEQN`. Two reliable recall days are required per participant.

Direct CDC download links (the same URLs the pipeline uses — `{year}` is `2005` or `2007`):

| Cycle | File | Link |
| --- | --- | --- |
| 2005–06 | `DEMO_D` | <https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2005/DataFiles/DEMO_D.xpt> |
| 2005–06 | `DR1TOT_D` / `DR2TOT_D` | <https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2005/DataFiles/DR1TOT_D.xpt> · <https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2005/DataFiles/DR2TOT_D.xpt> |
| 2005–06 | `DR1IFF_D` / `DR2IFF_D` | <https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2005/DataFiles/DR1IFF_D.xpt> · <https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2005/DataFiles/DR2IFF_D.xpt> |
| 2005–06 | `DSQ1_D` | <https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2005/DataFiles/DSQ1_D.xpt> |
| 2005–06 | `FSQ_D` | <https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2005/DataFiles/FSQ_D.xpt> |
| 2007–08 | `DEMO_E`, `DR1TOT_E`, `DR2TOT_E`, `DR1IFF_E`, `DR2IFF_E`, `FSQ_E` | same pattern with `2007` and the `_E` suffix |

Survey home pages (documentation, codebooks, questionnaires):
<https://wwwn.cdc.gov/nchs/nhanes/continuousnhanes/default.aspx?BeginYear=2005> ·
<https://wwwn.cdc.gov/nchs/nhanes/continuousnhanes/default.aspx?BeginYear=2007>

**No laboratory or biomarker file is downloaded or read anywhere in this repository.** The `*TOT`
files supply *reported nutrient intake from food*, not measured blood levels; the oldest pipeline
(`nutriguard_nhanes_pipeline.py`) is kept only as a research artifact and is not used by the product.

### Questionnaire → model features

The form asks **how often a person eats specific foods** — never "do you eat nutrient-rich
foods?" — and the backend converts those answers into the exact features the models were trained
on. The vocabulary lives in one place (`backend/app/foods.py`), so the questionnaire, the feature
builder and this table cannot drift apart.

| Food question | Frequency answers | Model feature |
| --- | --- | --- |
| Rice, roti, bread, maize, oats | daily / most days / weekly / rarely | `fg_grains_days` (0–2) |
| Eggs, meat or chicken, fish | daily / most days / weekly / rarely | `fg_meat_days` (max of the three) |
| Lentils, beans, chickpeas | daily / most days / weekly / rarely | `fg_legumes_days` |
| Milk, yogurt, cheese | daily / most days / weekly / rarely | `fg_dairy_days` |
| Leafy greens, other vegetables | daily / most days / weekly / rarely | `fg_vegetables_days` |
| Fruit | daily / most days / weekly / rarely | `fg_fruit_days` |
| Nuts, seeds | daily / most days / weekly / rarely | `fg_nuts_days` |

Other answers:

- **Typical portion size** → average portion grams (small 120 g, medium 220 g, large 350 g).
- **Supplement use** → binary flag, trained from the NHANES `DSQ1_D` supplement module.
- **Meals per day** → eating occasions.
- **Age, sex, education, household size** → collected directly.
- **Affordability / meal skipping / food access** → an income-ratio proxy and a 0–3
  food-insecurity score. These are *optional supporting context only*; they never produce the
  nutrient estimate.

An older client that sends only `food_groups` + coarse frequency still works: the API falls back
to the original group-to-feature mapping. The food-group list itself is derived from the food
answers, so both paths stay consistent.

These mappings are documented approximations and are listed as a limitation.

### Secondary overall-diversity model

The earlier model is retained for context. Its target is **low dietary diversity** — an average of
four or fewer of eight food groups across two recalls. Held-out metrics: precision **0.452**,
recall **0.748**, F1 **0.564**, PR-AUC **0.553**, ROC-AUC **0.779**. It no longer drives the
nutrient-specific result.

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
  "food_frequency": {
    "grains": "daily",
    "eggs": "weekly",
    "meat_chicken": "rarely",
    "fish": "rarely",
    "lentils_beans": "most_days",
    "milk_yogurt": "rarely",
    "leafy_vegetables": "weekly",
    "fruit": "weekly",
    "nuts_seeds": "rarely"
  },
  "food_groups": ["grains", "legumes", "other_veg"],
  "fruits_veg": "rarely",
  "protein_frequency": "sometimes",
  "affordability": "often",
  "skip_meals": true,
  "access": "moderate",
  "symptoms": [],
  "portion_size": "medium",
  "supplement_use": false
}
```

`food_frequency` is the primary diet input: keys are food-item ids (`grains`, `eggs`,
`meat_chicken`, `fish`, `lentils_beans`, `milk_yogurt`, `leafy_vegetables`, `orange_vegetables`,
`other_vegetables`, `fruit`, `nuts_seeds`, `oils_fats`) and values are `daily`, `most_days`,
`weekly` or `rarely`. If `food_groups` is omitted it is derived from these answers.

Backwards compatibility: `food_groups`, `fruits_veg`, `protein_frequency`, `portion_size` and
`supplement_use` keep their original ids, values and defaults. A request that sends only
`food_groups` is scored through the original group-to-feature mapping.

Response (abridged):

```json
{
  "risk_level": "High",
  "risk_score": 58,
  "diversity_score": 3,
  "diversity_band": "Low",
  "screen_basis": "model_estimate",
  "nutrient_basis": "trained_nutrient_model",
  "probability": 0.576,
  "target": "low_dietary_diversity",
  "nutrient_risks": [
    {
      "key": "iron_mg",
      "label": "Iron",
      "risk": "High",
      "estimated": 3.3,
      "reference": 10,
      "unit": "mg/day",
      "coverage_pct": 33,
      "missing_sources": ["legumes", "dark leafy greens"],
      "note": "Trained model estimate of inadequate intake from your reported diet. This is not a blood test or a deficiency diagnosis.",
      "source": "trained_nutrient_model",
      "probability": 0.82,
      "cycle": "NHANES 2005-06"
    }
  ],
  "model": {
    "name": "NutriGuard diversity model",
    "kind": "trained_ml",
    "dataset": "NHANES 2005–06"
  },
  "disclaimer": "…screening tool, not a medical diagnosis…"
}
```

`nutrient_basis` is `trained_nutrient_model` when the eight models load, otherwise
`intake_estimate`. Each `nutrient_risks` item carries `source`, `probability` and `cycle` so the UI
can state exactly where the number came from. When the diversity model is also unavailable,
`screen_basis` becomes `questionnaire_score` and the top-level `probability` is `null`.

Other endpoints:

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Service status + whether a trained model is loaded |
| GET | `/api/model` | Model card: nutrient model count, per-nutrient metrics, limitations |
| GET | `/api/food-groups` | Questionnaire food-group catalogue |
| GET | `/docs` | OpenAPI documentation |

Validation is strict for known fields: unknown food-group ids, out-of-range ages and invalid enums
return **HTTP 422**. New optional fields are tolerated on older clients.

---

## Reproducing the models

```bash
cd ml
# Public NHANES XPT files (~200 MB), downloaded once from cdc.gov
../.venv/bin/python nutriguard_nutrient_pipeline.py --download --train

# outputs_nutrients/
#   nutriguard_nutrients.joblib
#   metrics.json

# External (temporal) validation: frozen models applied to the other cycle
../.venv/bin/python nutriguard_nutrient_pipeline.py --validate
#   outputs_nutrients/external_validation.json

# Secondary diversity model
../.venv/bin/python nutriguard_diversity_pipeline.py --download --train
```

The earlier biomarker experiment can be reproduced with:

```bash
../.venv/bin/python nutriguard_nhanes_pipeline.py --download --target iron
```

It is kept for research transparency only and is not used by the product.

---

## Limitations

1. **Screening, not diagnosis.** Every output is an estimate from self-reported answers.
2. **Dietary intake only.** No blood test, biomarker, disease outcome or medication data is used.
3. **Population mismatch.** NHANES is a US sample with fortified foods; performance in Pakistan or
   other settings may differ.
4. **Two recall days.** Averaging two 24-hour recalls reduces single-day noise but does not fully
   capture usual intake.
5. **Uneven model quality.** Vitamin D (ROC-AUC 0.664) and B12 (PR-AUC 0.333) discriminate weakly;
   their bands are weak signals. High recall thresholds intentionally favour flagging over precision.
6. **Vitamin D context.** Sunlight, supplements absorbed from diet and medical conditions are not
   captured, so most people are flagged from dietary intake alone.
7. **Approximate mapping.** Questionnaire habits are converted to NHANES features with documented
   assumptions; portion size is a coarse three-level proxy.
8. **Supplements.** The 2007–08 cycle has no matching supplement file, so supplement use is `0`
   there; the feature is only informative for the 2005–06 models.
9. **No survey weights.** Metrics describe these samples, not national prevalence.
10. **No persistent storage.** Answers are used only to compute the result.

---

## What we would do with another month

**Model and evidence.**

- Collect or partner for a **South Asian / Pakistani dietary cohort** with consent, then rerun the
  frozen models and report the drop honestly. This is the single biggest open question.
- Add **probability calibration** (Platt/isotonic) and a decision-curve analysis, so a reported
  probability means what it says and the screening threshold can be chosen against clinical cost.
- Replace the two-recall label with **3+ non-consecutive recalls or a validated FFQ**, reducing
  within-person noise.
- Improve the weak nutrients: add sunlight and supplement-dose questions for vitamin D, and a
  dietary B12 source breakdown (fortified foods, dairy, animal foods).
- Apply **NHANES survey weights** and report confidence intervals, so the metrics describe a
  population rather than only the sample.
- Test **fairness across age, sex and income groups** and publish subgroup metrics.

**Product and deployment.**

- Add uptime monitoring, a custom domain and a one-click judge demo mode to the permanent Vercel
  deployment.
- Run usability testing with community health workers and students, then simplify the result card
  further.
- Add **Urdu and low-literacy** versions, and a printable one-page counselling sheet.
- Add an explicit **"not for pregnancy / children / diagnosed conditions"** gate before the
  questionnaire.
- Keep the no-storage promise, but add an optional local-only save for repeat screens.

> **Where we stand:** temporal external validation is done — the 2005–06 models were frozen and
> scored on the independent 2007–08 survey round (see *External (temporal) validation* above), and
> seven of eight models kept ROC-AUC 0.72–0.80. What is **not** done is validation on a *different
> population* such as a Pakistani dietary survey, which is the only way to show the model still
> works where it would actually be deployed.

A higher number is only plausible if the target is changed to something the questionnaire directly
measures, such as affordability risk — and the product claim is changed to match.

---

## Attribution

**Data.** CDC / National Center for Health Statistics, *National Health and Nutrition Examination
Survey (NHANES), 2005–2006 and 2007–2008*, public-use files. We downloaded only the demographic,
dietary recall, total nutrient intake, supplement and food-security modules listed above. NHANES is
not our data; we do not redistribute the raw `.xpt` files. The survey is conducted by NCHS and the
public files are used under their public-use terms.

**Reference standards.** Estimated Average Requirements and Dietary Reference Intakes from the
National Academies of Sciences, Engineering, and Medicine. WHO/FAO dietary-diversity guidance
(MDD-W, DDS/FCS) and the HFIAS food-security scale informed the secondary context questions.

**Software.** Python, scikit-learn, NumPy, pandas, joblib, FastAPI, Pydantic, React, Vite,
Tailwind CSS, pdf-lib, framer-motion, lucide-react, Recharts. All are open-source dependencies used
under their respective licences; no model API or hosted AI service is called at training or
inference time. Sahar's 1-minute demo was originally recorded on Loom and is shipped as a local
file.

**Code and model artifacts.** The questionnaire, FastAPI backend, feature mapping, eight
scikit-learn pipelines, evaluation scripts, frontend and PDF report were written by Team
NutriGuard. No pre-trained model weights, no third-party training code and no generated clinical
data were used.

---

## References

- CDC / NCHS. *National Health and Nutrition Examination Survey (NHANES), 2005–2006 and 2007–2008.*
  <https://wwwn.cdc.gov/nchs/nhanes/>
- National Academies of Sciences. *Dietary Reference Intakes* (EAR / RDA values).
- WHO / FAO. *Minimum Dietary Diversity for Women (MDD-W).*
- FAO. *Dietary Diversity Score / Food Consumption Score guidance.*
- Coates, Swindale & Bilinsky. *Household Food Insecurity Access Scale (HFIAS).*

---

## Status

- [x] Eight nutrient-specific local models trained and evaluated on dietary intake only
- [x] Nutrient-first questionnaire, result UI and PDF report
- [x] Optional portion-size and supplement fields; existing field ids unchanged
- [x] Honest model card, published metrics, limitations and disclaimer
- [x] Offline intake-estimate fallback
- [x] Temporal external validation: frozen 2005–06 models scored on the independent 2007–08 round (7 of 8 nutrients)
- [x] 1-minute walkthrough video recorded by Sahar and served locally on the landing page
- [x] Final 3:26 Devpost walkthrough recorded (`video-source/nutriguard-final-3min.mp4`, 2304×1440, H.264/AAC)
- [x] Evaluation, who-benefits/who-could-be-harmed, another-month plan and attribution sections
- [x] Upload the 3:26 video to YouTube and add the URL: <https://youtu.be/v-Md8HghPc8>
- [x] Permanent free Vercel deployment (frontend + Python API, no card):
  <https://nutriguard-ai-kappa.vercel.app>
- [ ] Custom domain and uptime monitoring
- [ ] Cross-population validation on a South Asian cohort
- [ ] Probability calibration and survey weights

Built by **Team NutriGuard** — a hackathon project by **Umar, Sahar and Khizar**.
Educational prototype — not a medical device.
