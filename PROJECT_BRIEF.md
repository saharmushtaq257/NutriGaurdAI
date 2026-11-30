# NutriGuard AI — Project Brief (Frozen v1.0)

One page. This is the single source of truth for the project objective.

## Our objective

Early screening of **potential nutritional risk** from a person's reported diet and habits.

We estimate risk of **inadequate nutrient intake** before it becomes a clinical problem.

This is **screening, not diagnosis**. We do not detect deficiencies or diseases.

## What the tool does

1. Person answers a short questionnaire: foods eaten, how often, meal pattern, age, sex, lifestyle, and affordability/access.
2. A trained model returns **one overall risk estimate** for low dietary diversity — an early signal that micronutrient intake may be insufficient.
3. The result shows:
   - the overall risk band and model probability
   - **estimated dietary coverage** for iron, vitamin B12, vitamin D and folate, based on the food groups reported
   - which dietary patterns may be contributing to the risk
   - evidence-based, food-based next steps
   - the screening-only disclaimer

## Role of affordability

Affordability/access is a **secondary factor**. It can influence food choices, but it is not the main prediction and does not define the result.

## How the model was built

- Data: CDC NHANES 2005–06, two 24-hour dietary recalls (`DR1IFF_D` + `DR2IFF_D`), `DEMO_D`, `FSQ_D`.
- Label: low dietary diversity = average of **4 or fewer of 8 food groups** across the two recalls.
- Cohort: 5,265 adults → 4,212 train / 1,053 held-out test.
- Model: scikit-learn logistic regression, threshold 0.47.
- Held-out metrics: precision 0.452, recall 0.748, F1 0.564, PR-AUC 0.553, ROC-AUC 0.779.
- No external AI API (no Gemini/OpenAI). No API key, no paid call. The trained file ships in the repo and runs in our FastAPI backend.

## What we do NOT claim

- No diagnosis of iron/B12/vitamin D/folate deficiency.
- No blood-test or biomarker prediction.
- No disease detection (e.g. anaemia).
- No 90% accuracy claim.
- The nutrient panel is an **intake-pattern estimate from reported foods**, not a measurement of nutrient levels in the body.

## Team

- Umar — frontend, backend, model, deployment
- Sahar — research, questionnaire, 1-minute demo video
- Khizar — dataset review and side analysis

## Change rule

This brief is frozen. Any change needs agreement from all three members.
