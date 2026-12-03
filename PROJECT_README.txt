NutriGuard AI - OVERALL PROJECT README (PLAIN TEXT FOR TEAM)
Aligned with Sahar's stated objective and the frozen PROJECT_BRIEF.md (v1.0).
Share this file as-is with the team.

==============================================================
1. ONE-LINE OBJECTIVE
==============================================================
Early nutritional risk screening from a person's reported diet: what they eat,
how often they eat it, portion size, supplement use, meal pattern, habits and
basic lifestyle context.

We estimate the risk of POTENTIAL INADEQUATE NUTRIENT INTAKE before it becomes a
clinical problem. This is SCREENING ONLY. It is NOT a diagnosis of deficiency,
disease or any medical condition.

==============================================================
2. WHAT SAHAR ASKED FOR - AND WHAT WE ACTUALLY BUILT
==============================================================
Sahar's requirement:
- Identify early risk of potential nutrient problems from dietary intake,
  food consumption patterns, frequency, habits and lifestyle factors.
- Nutrients named: iron, vitamin B12, vitamin D, folate, vitamin C, vitamin A,
  vitamin B6 and other selected nutrients.
- Affordability/access may be included, but only as a secondary factor.
- No blood tests or biomarkers as inputs - dietary intake only.
- Output must be an early nutritional risk-screening tool, not a diagnosis.

What is shipped now:
- A 5-step questionnaire: profile, FOODS YOU EAT (how often you eat 12
  specific foods), diet pattern (portion size + supplements), optional
  context, review. We ask about foods, never "do you eat nutrient-rich
  foods?" - exactly as Sahar's brief asks.
- EIGHT locally trained models, one per nutrient: iron, folate, vitamin B12,
  vitamin D, vitamin C, vitamin A, vitamin B6 and calcium.
- The nutrient panel is now the PRIMARY result on the website and in the PDF.
  The overall diet-diversity band is secondary context.
- Each nutrient shows: risk band, model estimate, intake vs reference,
  coverage percentage, missing food sources and a plain-language note.
- Contributing dietary patterns shown as transparent factors.
- Food-based next steps, with budget-aware suggestions where useful.
- Downloadable PDF report with the same nutrient-first result.

==============================================================
3. HONEST BOUNDARY - PLEASE READ BEFORE SHARING
==============================================================
The earlier version of this file said: "No further model claim should be added
unless a nutrient-specific model is actually trained, evaluated and documented."

That has now been done. We trained and evaluated eight nutrient-specific models.
So we may say: "our models estimate the risk of inadequate dietary intake."

We still DO NOT claim:
- Diagnosis of iron, B12, vitamin D, folate or any other deficiency.
- Blood-test, biomarker or body-nutrient-level prediction.
- Disease detection such as anaemia.
- Clinical validation or "90% accuracy".

Important distinction:
- The labels come from reported DIETARY INTAKE (two 24-hour recalls compared
  with EAR / adult reference values). No blood tests or biomarkers are used.
- Vitamin D says: dietary sources only; sunlight and supplements are not
  included in the label. Its model is a rough flag, not a reliable classifier.
- B12 and B6 models are weaker; their bands are weak signals, not diagnoses.

Affordability and access:
- Still collected because they influence food choices.
- Down-weighted in the rules and labelled "(secondary)".
- They do not define the main prediction.

==============================================================
4. SYSTEM THAT IS ACTUALLY RUNNING
==============================================================
Frontend:
- React 19 + Vite + Tailwind CSS v4.
- Landing page, questionnaire, nutrient-first result view, PDF export,
  offline fallback.

Backend:
- FastAPI + Pydantic validation.
- Endpoints:
    GET  /api/health      service + model status
    GET  /api/model       model card, nutrient count, metrics, limitations
    GET  /api/food-groups food group catalogue
    POST /api/screening   main screening result
    /docs                 interactive API docs

Models (all local, no external AI API):
- ml/outputs_nutrients/nutriguard_nutrients.joblib  (8 nutrient models - PRIMARY)
- ml/outputs_diversity/nutriguard_diversity.joblib  (overall diversity - SECONDARY)

No database:
- Screening is stateless. Answers are not stored.

Branding:
- NutriGuard branding/assets only. No Farhan branding, links or colours.

==============================================================
5. DATASET AND MODEL CARD
==============================================================
Main data: CDC NHANES public XPT files.
- 2005-06 (suffix D): DEMO, DR1IFF, DR2IFF, DR1TOT, DR2TOT, FSQ, DSQ1.
- 2007-08 (suffix E): DEMO, DR1IFF, DR2IFF, DR1TOT, DR2TOT, FSQ.
  The 2005-06 total nutrient files do NOT contain vitamin D, so vitamin D and
  calcium are trained on 2007-08.
- All files merged on SEQN. Two reliable recall days are required.

Label for each nutrient:
- 1 (possible inadequate intake) when the average of the two recall days is
  below the EAR / adult reference value. Otherwise 0.
- Iron, folate, B12, vitamin C, vitamin A, B6: EAR-based.
- Vitamin D: RDA/AI 10 mcg (no EAR established).
- Calcium: approximate adult EAR 800 mg.

Cohort:
- 2005-06: 4,050 adults aged 19-80 (3,240 train / 810 test).
- 2007-08: 4,791 adults aged 19-80 (3,832 train / 959 test).

Features (questionnaire-compatible):
- age, sex, education, income ratio, household size, meals per day,
  portion grams, supplement use, food-security score, food-group count,
  and days eaten for seven broad food groups.

Held-out metrics (precision / recall / F1 / ROC-AUC):
- Iron:          0.361 / 0.943 / 0.522 / 0.773
- Folate:        0.433 / 0.978 / 0.600 / 0.762
- Vitamin B12:   0.326 / 0.400 / 0.359 / 0.739
- Vitamin C:     0.483 / 0.990 / 0.649 / 0.785
- Vitamin A:     0.557 / 1.000 / 0.715 / 0.731
- Vitamin B6:    0.341 / 0.654 / 0.448 / 0.786
- Vitamin D:     0.930 / 0.996 / 0.962 / 0.664
- Calcium:       0.555 / 0.970 / 0.706 / 0.745
Full metrics, including PR-AUC and confusion matrices:
ml/outputs_nutrients/metrics.json

External (temporal) validation - DONE:
The 2005-06 models were frozen (no retraining, same thresholds) and scored on
the independent 2007-08 survey round. Seven of eight kept ROC-AUC 0.72-0.80:
- Iron 0.765, Folate 0.753, B12 0.733, Vitamin C 0.767,
  Vitamin A 0.721, Vitamin B6 0.795, Calcium 0.784 (trained on E).
- Vitamin D cannot be validated this way: 2005-06 has no dietary vitamin D.
Reproduce: cd ml && ../.venv/bin/python nutriguard_nutrient_pipeline.py --validate
Output:   ml/outputs_nutrients/external_validation.json
This is temporal generalisation on a US sample. Cross-population validation on
a South Asian cohort is still NOT done and must not be claimed.

Secondary diversity model (unchanged):
- Label: average of 4 or fewer of 8 food groups across two recalls.
- Precision 0.452, recall 0.748, F1 0.564, PR-AUC 0.553, ROC-AUC 0.779.

Secondary research only (not model inputs):
- Khizar's Pakistan DHS review/side analysis.
- Sahar's biomarker-related research.
These do not become diagnosis labels or model features.

==============================================================
6. QUESTIONNAIRE / API CONTRACT - DO NOT BREAK
==============================================================
NEW primary diet question (Sahar's spec): we ask about FOODS, not nutrients.

  "How often do you eat ...?"  ->  daily | most_days | weekly | rarely

Food items (ids sent as food_frequency):
  grains, eggs, meat_chicken, fish, lentils_beans, milk_yogurt,
  leafy_vegetables, orange_vegetables, other_vegetables, fruit,
  nuts_seeds, oils_fats

The backend converts these answers into the trained model's food-group
features. If food_groups is not sent, it is derived from food_frequency.
The mapping lives in ONE place: backend/app/foods.py

All existing field IDs and allowed values were NOT changed. Optional fields
added earlier keep their defaults, so old answers and old clients still work:
- portion_size: small | medium | large   (default: medium)
- supplement_use: true | false           (default: false)

Existing request fields:
- age (number)
- sex: female | male | other
- household_size (number)
- education (number)
- meals_per_day (number)
- fruits_veg: daily | sometimes | rarely
- protein_frequency: daily | sometimes | rarely
- affordability: never | sometimes | often
- skip_meals: true | false
- access: easy | moderate | difficult
- symptoms: list (context only; never diagnostic)
- food_groups: list of group IDs below

Food group IDs (unchanged):
grains, legumes, dairy, meat, dark_leafy, vitamin_a, other_veg, fruit, nuts, oils

Response additions:
- nutrient_basis: "trained_nutrient_model" or "intake_estimate".
- Each nutrient_risks item now includes:
    source: "trained_nutrient_model" or "intake_estimate"
    probability: number when a trained model produced it, otherwise null
    cycle: "NHANES 2005-06" or "NHANES 2007-08" (training cycle)
    reference: the EAR / adult reference value used for that nutrient
- Existing fields such as risk_level, risk_score, probability, factors and
  recommendations are still present.

==============================================================
7. AI/ML HONESTY
==============================================================
No Gemini, no OpenAI, no Anthropic, no external AI service.
No API key. No paid call. No hidden model.

Backend Python dependencies are normal local libraries:
fastapi, uvicorn, pydantic, pandas, numpy, scikit-learn, joblib.

When the API/models are live:
- nutrient_basis = "trained_nutrient_model".
- The eight nutrient models drive the nutrient panel.
- screen_basis = "model_estimate" for the secondary diversity band.

When offline:
- The frontend uses transparent intake estimates and questionnaire rules.
- probability = null and the result is labelled "Offline rules".

==============================================================
8. CURRENT LIVE PROOF
==============================================================
Temporary preview URL:
https://nutriguard-ai-kappa.vercel.app

Live system check:
https://nutriguard-ai-kappa.vercel.app/system-check.html

PERMANENT HOSTING (free Vercel Hobby, no card):
The React frontend is static and the FastAPI app runs as a Python serverless
function at api/index.py. There is no separate backend tunnel and no server to
keep alive. Redeploy with:

  npx vercel@latest deploy --prod --yes --archive=tgz

Local production preview (optional, for recording):
Serve the production build, not the dev server.

  cd frontend
  npm run build
  npm run preview -- --port 5173 --host 127.0.0.1

Why: the dev server compiles on demand. Over a tunnel that can time out, and
the PDF engine (pdf-lib) failed with a 504 for exactly that reason. The
production build serves ready files, so Download PDF works reliably.

Expected result after the retrain:
- BACKEND: PASS
- NUTRIENT MODELS: PASS  (8 models loaded)
- SCREENING: PASS  (nutrient_basis = trained_nutrient_model, 8 trained items)

Important:
- The Vercel URL above is permanent for the hackathon and works without the
  laptop being awake.
- The old ngrok tunnel is no longer needed. Use it only for a quick local demo.

==============================================================
9. VERIFICATION ALREADY DONE
==============================================================
- Backend tests: 5/5 passed.
- Frontend lint: passed.
- Frontend production build: passed.
- Eight nutrient models trained from public NHANES files and saved.
- /api/model: nutrient_models_loaded = true, nutrient_count = 8.
- Live endpoints verified after the retrain: nutrient_basis =
  trained_nutrient_model, 8 trained nutrient items returned.
- GitHub repo: https://github.com/saharmushtaq257/NutriGaurdAI
- Current branch: main.

Recent commits:
- 45ff4e3 Make nutrient intake risk the focus of screening results
- 4786b65 Align remaining copy with nutrient-first screening
- 0a43758 Add plain-text team overview

==============================================================
10. TEAM ROLES
==============================================================
Umar:
- Frontend, backend, AI/ML, deployment, verification.

Sahar:
- Research, questionnaire, final 1-minute demo video.
- Review that the wording matches her objective.

Khizar:
- Dataset review and side analysis.
- Keep communication simple and check the frozen brief.

All three:
- PROJECT_BRIEF.md is frozen. Any change needs agreement from all members.

==============================================================
11. HOW TO CHECK THIS IN 5 MINUTES
==============================================================
1. Open https://nutriguard-ai-kappa.vercel.app/system-check.html
   Confirm all three badges say PASS.

2. Open https://nutriguard-ai-kappa.vercel.app
   Click Start free screening.

3. Select a small number of food groups, for example grains, legumes and fruit.
   Choose a small portion and no supplements. Get the result.

4. Check that the result shows:
   - nutrient intake risk FIRST, with eight nutrients including iron, folate,
     B12, vitamin D, vitamin C, vitamin A, B6 and calcium
   - a badge saying "Primary - trained models" and a model estimate percentage
   - "not a blood test", "not a deficiency diagnosis" wording
   - overall diet diversity shown SECONDARY
   - contributing factors and food-based next steps
   - Download PDF button

5. Download the PDF and check the same nutrient-first panel appears there.

6. Read PROJECT_BRIEF.md. It is the frozen one-page source of truth.

==============================================================
12. STILL PENDING
==============================================================
- Sahar's 1-minute video: RECORDED (1:18) and played on the landing page.
  Loom source: https://www.loom.com/share/335bcc00a2c2417e8b9e1480a4be05df
  Served locally from: frontend/public/loom-video.mp4
  Poster:              frontend/public/media/loom-video-poster.jpg
- Full 3:26 walkthrough: RECORDED and uploaded to YouTube.
  https://youtu.be/v-Md8HghPc8
  Linked from the README, Devpost submission and the technical page.
- Final hosting URL: DONE. Permanent free Vercel deployment:
  https://nutriguard-ai-kappa.vercel.app
- Group feedback after sharing this updated link.
- The sentence "no further model claim..." is now RESOLVED: the nutrient
  models were trained, evaluated and documented in this file and README.md.

==============================================================
13. BOTTOM LINE FOR SAHAR AND THE TEAM
==============================================================
We built an early nutrition risk-screening app that starts from reported diet
and habits. The primary result now comes from eight locally trained,
nutrient-specific models that estimate risk of inadequate dietary intake.
Labels come from dietary intake only, never blood tests. Affordability is
present but secondary. Nothing claims diagnosis, blood levels, disease
detection or 90% accuracy. The repo is pushed and the live check is passing.
