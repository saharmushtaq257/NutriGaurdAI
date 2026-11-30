NutriGuard AI - OVERALL PROJECT README (PLAIN TEXT FOR TEAM)
Aligned with Sahar's stated objective and the frozen PROJECT_BRIEF.md (v1.0).
Share this file as-is with the team.

==============================================================
1. ONE-LINE OBJECTIVE
==============================================================
Early nutritional risk screening from a person's reported diet: what they eat,
how often they eat it, meal pattern, habits, lifestyle and basic context.

We estimate the risk of POTENTIAL INADEQUATE NUTRIENT INTAKE before it becomes a
clinical problem. This is SCREENING ONLY. It is NOT a diagnosis of deficiency,
disease or any medical condition.

==============================================================
2. WHAT SAHAR ASKED FOR - AND WHAT WE ACTUALLY BUILT
==============================================================
Sahar's requirement:
- Identify early risk of potential nutrient deficiencies from dietary intake,
  food consumption patterns, frequency, habits and lifestyle factors.
- Examples named by Sahar: iron, vitamin B12, vitamin D and folate.
- Affordability/access may be included, but only as a secondary factor.
- Output must be an early nutritional risk-screening tool, not a diagnosis.

What is shipped:
- A 4-step questionnaire: profile, diet, access/context, review.
- One overall early-risk band from a trained local ML model.
- A nutrient intake panel for iron, folate, vitamin B12 and vitamin D, plus
  calcium and vitamin A as extra useful nutrients.
- For each nutrient: estimated intake from reported foods, approximate adult
  reference value, coverage percentage, risk band, missing food sources and a
  short plain-language note.
- Contributing dietary patterns shown as transparent factors.
- Food-based next steps, with budget-aware suggestions where useful.
- Downloadable PDF report with the same result, nutrient panel, factors,
  recommendations, model card and disclaimer.
- Screening-only disclaimer everywhere.

==============================================================
3. HONEST BOUNDARY - PLEASE READ BEFORE SHARING
==============================================================
We DO NOT claim:
- Diagnosis of iron, B12, vitamin D or folate deficiency.
- Blood-test, biomarker or body-nutrient-level prediction.
- Disease detection such as anaemia.
- Clinical validation or "90% accuracy".

Important distinction:
- The trained ML model predicts LOW DIETARY DIVERSITY as an early signal that
  micronutrient intake may be insufficient.
- The nutrient panel is NOT a nutrient-specific ML prediction. It is a
  transparent intake-pattern estimate: reported food groups x approximate
  servings x approximate nutrient values, compared with approximate adult
  reference intakes.
- Vitamin D explicitly says: dietary sources only; sunlight and supplements are
  not included.

Affordability and access:
- Still collected because they influence food choices.
- Down-weighted in the rule fallback and labelled "(secondary)".
- They do not define the main prediction.

==============================================================
4. SYSTEM THAT IS ACTUALLY RUNNING
==============================================================
Frontend:
- React 19 + Vite + Tailwind CSS v4.
- Landing page, questionnaire, result view, PDF export, offline fallback.
- Same-origin /api calls in development via Vite proxy.

Backend:
- FastAPI + Pydantic validation.
- Endpoints:
  GET  /api/health      service + model status
  GET  /api/model       model card and limitations
  GET  /api/food-groups food group catalogue
  POST /api/screening   main screening result
  /docs                 interactive API docs

Model:
- scikit-learn logistic regression, shipped as
  ml/outputs_diversity/nutriguard_diversity.joblib.
- Runs locally inside our FastAPI backend. No external AI API.

No database:
- Screening is stateless. Answers are not stored.

Branding:
- NutriGuard branding/assets only. No Farhan branding, links or colours.

==============================================================
5. DATASET AND MODEL CARD
==============================================================
Main dataset:
- CDC NHANES 2005-06.
- Files: DEMO_D, DR1IFF_D, DR2IFF_D, FSQ_D.
- Two 24-hour dietary recalls build the label.

Label:
- Low dietary diversity = average of 4 or fewer of 8 food groups across the
  two recall days.

Cohort:
- 10,348 -> 8,429 with two recalls -> 5,265 adults.
- Split: 4,212 train / 1,053 held-out test.
- Positive rate: 26.4%.

Model inputs (unchanged):
- age
- sex_female
- income_ratio
- household_size
- education
- food_security
- meals_per_day

Food groups are NOT model inputs. They are used for the nutrient panel and
transparent explanation.

Published held-out metrics:
- Precision: 0.452
- Recall:    0.748
- F1:        0.564
- PR-AUC:    0.553
- ROC-AUC:   0.779
- Threshold: 0.47

Secondary research only (not main model inputs):
- Khizar's Pakistan DHS review/side analysis.
- Sahar's biomarker-related research.
These do not become diagnosis labels or model features.

==============================================================
6. QUESTIONNAIRE / API CONTRACT - DO NOT BREAK
==============================================================
Field IDs and allowed values were NOT changed, so the backend contract stays
compatible with what Sahar designed.

Request fields:
- age (number)
- sex: female | male
- household_size (number)
- education (number)
- meals_per_day (number)
- fruits_veg: daily | sometimes | rarely
- protein_frequency: daily | sometimes | rarely
- affordability: often | sometimes | rarely
- skip_meals: true | false
- access: easy | moderate | difficult
- symptoms: list (kept for compatibility; not used for diagnosis)
- food_groups: list of group IDs below

Food group IDs (unchanged):
grains, legumes, dairy, meat, dark_leafy, vitamin_a, other_veg, fruit, nuts, oils

Response adds:
- nutrient_risks: six items with label, risk, estimated intake, reference,
  unit, coverage percentage, missing food sources and note.
- model notes updated to state affordability is secondary and nutrient risks
  are intake estimates, not blood levels.

Existing fields such as risk_level, probability, factors and recommendations
are still present.

==============================================================
7. AI/ML HONESTY
==============================================================
No Gemini, no OpenAI, no Anthropic, no external AI service.
No API key. No paid call. No hidden model.

Backend Python dependencies are normal local libraries:
fastapi, uvicorn, pydantic, pandas, numpy, scikit-learn, joblib.

When the API/model is live:
- screen_basis = "model_estimate".
- The trained model drives the visible risk band.

When offline:
- The frontend uses transparent questionnaire rules.
- probability = null and the result is labelled "Offline rules".

==============================================================
8. CURRENT LIVE PROOF
==============================================================
Temporary preview URL:
https://evolve-late-vanish.ngrok-free.dev

Live system check:
https://evolve-late-vanish.ngrok-free.dev/system-check.html

Current result:
- BACKEND: PASS
- MODEL: PASS
- SCREENING: PASS
- The screening check now also requires 6 nutrient items.

Important:
- The ngrok URL is temporary and changes if the tunnel/process restarts.
- Final hosting is still pending (planned: Vercel frontend + Render/Railway
  backend).

==============================================================
9. VERIFICATION ALREADY DONE
==============================================================
- Backend tests: 4/4 passed.
- Frontend lint: passed.
- Frontend production build: passed.
- /api/health: trained_model_loaded = true.
- /api/model: trained = true, version 2.0, ROC-AUC 0.779.
- /api/screening: model_estimate with 6 nutrient risks.
- Browser test: full questionnaire -> result page shows nutrient panel,
  trained ML basis, disclaimer and Download PDF button.
- PDF export: valid PDF generated with the nutrient panel included.
- GitHub repo: https://github.com/saharmushtaq257/NutriGaurdAI
- Current branch: main.
- Working tree: clean.
- Local and origin/main: 4786b65.

Recent commits:
- 45ff4e3 Make nutrient intake risk the focus of screening results
- 4786b65 Align remaining copy with nutrient-first screening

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
1. Open https://evolve-late-vanish.ngrok-free.dev/system-check.html
   Confirm all three badges say PASS.

2. Open https://evolve-late-vanish.ngrok-free.dev
   Click Start free screening.

3. Select a small number of food groups, for example grains, legumes and fruit.
   Get the result.

4. Check that the result shows:
   - one overall risk band
   - nutrient intake risk panel with iron, folate, B12, vitamin D, calcium and
     vitamin A
   - "estimated from reported foods", not blood test/diagnosis
   - contributing factors and food-based next steps
   - Download PDF button

5. Download the PDF and check the same nutrient panel appears there.

6. Read PROJECT_BRIEF.md. It is the frozen one-page source of truth.

==============================================================
12. STILL PENDING
==============================================================
- Sahar's final 1-minute video. Current file is a placeholder:
  frontend/public/media/nutriguard-demo.mp4
- Final hosting URLs. Current ngrok link is temporary.
- Group feedback after sharing this updated link.
- No further model claim should be added unless a nutrient-specific model is
  actually trained, evaluated and documented.

==============================================================
13. BOTTOM LINE FOR SAHAR AND THE TEAM
==============================================================
We built an early nutrition risk-screening app that starts from reported diet
and habits, shows one honest overall risk band, and adds nutrient-specific
intake estimates for the nutrients Sahar named. Affordability is present but
secondary. Nothing claims diagnosis, blood levels, disease detection or 90%
accuracy. The live site and system check are working, and the repo is pushed.
