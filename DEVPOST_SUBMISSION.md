# Devpost submission — NutriGuard AI

Copy/paste these fields into the Devpost project form. The YouTube link is already filled in.

---

## Basic information

**Project name:** NutriGuard AI

**Tagline:** Nutrient-specific nutrition screening from the foods people actually eat — not a blood test.

**Built with:** Python, FastAPI, scikit-learn, NumPy, pandas, joblib, React, Vite, Tailwind CSS,
PDF-lib, NHANES (CDC), Render/Vercel (deployment target).

**Public repository:** https://github.com/saharmushtaq257/NutriGaurdAI

**Demo video:** https://youtu.be/v-Md8HghPc8 (3:26, recorded walkthrough — dataset, models, live checks)

**Live project:** https://nutriguard-ai-kappa.vercel.app (free permanent Vercel Hobby deployment, no
card, all eight models loaded)

**Technical walkthrough:** https://nutriguard-ai-kappa.vercel.app/technical.html

**Live proof page:** https://nutriguard-ai-kappa.vercel.app/system-check.html

---

## Inspiration

Nutrient gaps are common, but they are invisible without a blood test — and most people do not have
one. At the same time, the first thing a clinician or community health worker can usually ask is
not "what is your serum ferritin?" but "what did you eat this week?"

We wanted to test a narrower, honest question: **can a short food questionnaire rank people by
their risk of inadequate dietary intake, using only public data and a model small enough to run
locally?**

The brief for this hackathon asks for something that helps people notice, measure or act on a
health problem, and that shows where it works and where it fails. Nutrient inadequacy is a good
fit: it is common, diet-driven, and measurable against a public reference (the EAR). It is also
easy to overclaim, so the project is deliberately framed as **screening, not diagnosis**.

## What it does

NutriGuard AI is a working full-stack screening tool:

1. A person answers a short questionnaire about **real foods** — how often they eat rice, eggs,
   lentils, milk, leafy greens, fruit, nuts and so on — plus portion size, supplement use, meals per
   day and basic demographics.
2. The FastAPI backend converts those food answers into the same 17 features the models were trained
   on: seven food-group day counts, age, sex, education, income ratio, household size, meals per
   day, portion grams, supplement use, food-security context.
3. **Eight separately trained logistic-regression models** — iron, folate, vitamin B12, vitamin D,
   vitamin C, vitamin A, vitamin B6 and calcium — each return a risk band, a model probability, the
   estimated intake and the EAR reference.
4. The result page explains contributing dietary patterns and suggests food-based next steps. It
   can be downloaded as a PDF report.

The overall dietary-diversity score and affordability answers are shown as **secondary context**.
They never produce the nutrient estimate.

Every result says: **screening estimate only — not a blood test, not a deficiency diagnosis.**

## How we built it

**Data.** Public CDC NHANES, two cycles: 2005–06 and 2007–08. We merge five modules on participant
ID (`SEQN`): demographics, both 24-hour dietary recalls, total nutrient intake, supplement use, and
food security as context. Only adults with two reliable recall days are kept: **4,050** in 2005–06
and **4,791** in 2007–08. No laboratory or biomarker file is downloaded or read anywhere.

**Labels.** For each nutrient, the two recall days are averaged and the label is `1` when the
average is below the sex-specific Estimated Average Requirement — for example iron 11 mg for women,
vitamin C 60 mg, folate 320 µg. Labels come from reported diet only. This is the key design choice:
the model learns diet → inadequacy risk, not diet → blood level.

**Features.** 17 features, including seven food-group day counts (dairy, meat, legumes, nuts,
grains, fruit, vegetables) that the questionnaire can actually collect. Food groups are inputs and
never part of the label, so there is no leakage.

**Models.** One scikit-learn `Pipeline` per nutrient: median imputation → standard scaling →
logistic regression (`class_weight="balanced"`, `C=0.5`, `max_iter=2000`). Imputation and scaling
are fitted inside the pipeline on the training split only.

**Training and evaluation.** One deterministic 80/20 stratified split (`random_state=42`). The
decision threshold is chosen only from 5-fold cross-validated out-of-fold probabilities on the
training split (max F2, precision ≥ 0.35). The held-out test set is scored once and never used for
tuning. No hyper-parameter search, no external data, no pre-trained model, no hosted AI API.

**Temporal external validation.** We froze the 2005–06 models and applied them, without retraining
or re-tuning, to the independently collected 2007–08 survey. Seven of eight models kept their
ranking ability.

**App.** React 19 + Vite + Tailwind frontend, FastAPI + Pydantic backend, scikit-learn models loaded
from a single joblib bundle at startup.

## Evaluation

**Task and metric.** Per-nutrient binary classification: is the two-day average intake below the
EAR? The primary metric is **ROC-AUC**, which measures whether the model ranks a below-EAR person
above an adequate person. We also report PR-AUC, precision, recall, F1 and the confusion matrix at
the shipped threshold. **ROC-AUC 0.50 is the no-information baseline.**

**How it was measured.**

- One deterministic **80/20 stratified holdout**, seed 42.
- Threshold selected from **5-fold cross-validated out-of-fold training probabilities only**,
  maximising F2 subject to precision ≥ 0.35, because a missed at-risk person costs more than an
  extra flag in screening.
- The test set was untouched until the final report. Metrics are written to
  `ml/outputs_nutrients/metrics.json`.
- Temporal external validation: frozen 2005–06 pipelines and thresholds applied to 2007–08, labels
  rebuilt from that cycle's own recalls, no retraining.
- A stranger can rerun both evaluations with the commands in the README
  (`nutriguard_nutrient_pipeline.py` and `--validate`).

**Results.**

| Nutrient | Held-out ROC-AUC | External ROC-AUC (frozen) |
| --- | --- | --- |
| Iron | 0.773 | 0.765 |
| Folate | 0.762 | 0.753 |
| Vitamin B12 | 0.739 | 0.733 |
| Vitamin C | 0.785 | 0.767 |
| Vitamin A | 0.731 | 0.721 |
| Vitamin B6 | 0.786 | 0.795 |
| Calcium | 0.745 | 0.784 |
| Vitamin D | 0.664 | not possible (no 2005–06 intake variable) |

Seven of eight models are at or above 0.73 on the held-out split, and seven of eight keep
0.721–0.795 on the independent survey round. Thresholds transfer as well: recall stays above 0.90
for six models.

The earlier overall-diversity model (secondary context only) scored ROC-AUC 0.779 against a
rule-based baseline with F1 0.341; the trained model reached F1 0.564.

**What the result means.** The models provide a useful **ranking signal** for dietary screening.
A high band means "this diet looks low in this nutrient and is worth a conversation" — not "this
person is deficient".

**When the result stops being useful.** It is not validated on a South Asian or Pakistani
population. NHANES is a US sample with fortified foods. It does not capture malabsorption, medical
conditions, pregnancy, medication interactions or sunlight. Vitamin D and B12 discriminate weakly.
Self-reported intake and the coarse portion proxy add error. It must not be used to rule out a
deficiency or as a stand-alone clinical decision.

## Who benefits, and who could be harmed

**Who benefits.**

- Community health workers and primary-care teams who need a fast, food-based first screen before a
  referral or an expensive assessment.
- Students and researchers who need a transparent, reproducible dietary-risk pipeline built on
  public data.
- People who want early, practical feedback about the variety of foods they eat, without a blood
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
- **Population mismatch.** A US-trained model may be wrong for South Asian diets and fortification
  patterns. This is stated in the app, README and model card, and cross-population validation is the
  top item for the next month.
- **Stigma or blame.** Results are phrased as diet patterns to improve, not personal failure, and
  affordability is treated as context rather than a risk label.
- **Eating disorders and vulnerable groups.** A food-frequency questionnaire can be distressing for
  some people; the tool is not designed for clinical eating-disorder care. It is also not intended
  for children, pregnancy or people managing a diagnosed condition without clinician involvement.
- **Privacy.** Answers are processed in memory to produce the result. No account, name, email or
  persistent storage is used.

## Limitations

1. **Screening, not diagnosis.** Every output is an estimate from self-reported answers.
2. **Dietary intake only.** No blood test, biomarker, disease outcome or medication data is used.
3. **Population mismatch.** NHANES is a US sample with fortified foods; performance in Pakistan or
   other settings may differ.
4. **Two recall days.** Averaging two 24-hour recalls reduces single-day noise but does not fully
   capture usual intake.
5. **Uneven model quality.** Vitamin D (ROC-AUC 0.664) and B12 (PR-AUC 0.333) discriminate weakly;
   their bands are weak signals. High-recall thresholds intentionally favour flagging over precision.
6. **Vitamin D context.** Sunlight, supplements absorbed from diet and medical conditions are not
   captured, so most people are flagged from dietary intake alone.
7. **Approximate mapping.** Questionnaire habits are converted to NHANES features with documented
   assumptions; portion size is a coarse three-level proxy.
8. **Supplements.** The 2007–08 cycle has no matching supplement file, so supplement use is `0`
   there; the feature is only informative for the 2005–06 models.
9. **No survey weights.** Metrics describe these samples, not national prevalence.
10. **No persistent storage.** Answers are used only to compute the result.

## What we learned

- A small, interpretable model can still be useful when the label is defined carefully and the
  evaluation is honest. The hard part was not the classifier; it was proving the label and the
  features measure the same thing.
- Temporal external validation is a much stronger claim than a random split, and it is cheap to do
  when the data already has two cycles.
- The weak nutrients are informative. Reporting vitamin D at 0.664 and saying it is weak is more
  credible than hiding it or claiming a single "90% accuracy" number.
- "Screening, not diagnosis" is not just a disclaimer; it changes the product, the copy, the PDF and
  the threshold choice.

## What we would do with another month

**Model and evidence.**

- Collect or partner for a **South Asian / Pakistani dietary cohort** with consent, then rerun the
  frozen models and report the drop honestly. This is the biggest open question.
- Add **probability calibration** (Platt/isotonic) and a decision-curve analysis, so a reported
  probability means what it says and the threshold can be chosen against clinical cost.
- Replace the two-recall label with **3+ non-consecutive recalls or a validated FFQ**.
- Improve the weak nutrients: add sunlight and supplement-dose questions for vitamin D, and a
  dietary B12 source breakdown.
- Apply **NHANES survey weights** and report confidence intervals.
- Test **fairness across age, sex and income groups** and publish subgroup metrics.

**Product and deployment.**

- Add uptime monitoring and a one-click judge demo mode to the permanent Vercel deployment.
- Run usability testing with community health workers and students.
- Add **Urdu and low-literacy** versions and a printable one-page counselling sheet.
- Add an explicit **"not for pregnancy / children / diagnosed conditions"** gate before the
  questionnaire.

## Full attribution

- **Dataset:** CDC / National Center for Health Statistics, *National Health and Nutrition
  Examination Survey (NHANES), 2005–2006 and 2007–2008*, public-use files. We downloaded the
  demographic, dietary recall, total nutrient intake, supplement and food-security modules only. We
  do not redistribute the raw `.xpt` files.
- **Reference standards:** Dietary Reference Intakes / Estimated Average Requirements from the
  National Academies of Sciences, Engineering, and Medicine; WHO/FAO dietary-diversity guidance
  (MDD-W, DDS/FCS); HFIAS food-security scale.
- **Software:** Python, scikit-learn, NumPy, pandas, joblib, FastAPI, Pydantic, React, Vite,
  Tailwind CSS, pdf-lib, framer-motion, lucide-react, Recharts. Open-source dependencies used under
  their respective licences. No hosted AI/model API is called at training or inference time.
- **Code and models:** Questionnaire, FastAPI backend, feature mapping, eight scikit-learn
  pipelines, evaluation scripts, frontend and PDF report were written by Team NutriGuard. No
  pre-trained model weights or third-party training code were used.
- **Team:** Umar Akhtar (frontend, backend, AI/ML pipeline, training and evaluation, deployment),
  Sahar Mushtaq (research, questionnaire design and wording review, demo videos), Khizar (dataset
  review, side analysis, consistency checks).

## Try it

- App: https://nutriguard-ai-kappa.vercel.app
- Full video: https://youtu.be/v-Md8HghPc8
- Technical page: https://nutriguard-ai-kappa.vercel.app/technical.html
- Live proof: https://nutriguard-ai-kappa.vercel.app/system-check.html
- API health: https://nutriguard-ai-kappa.vercel.app/api/health
- Repository: https://github.com/saharmushtaq257/NutriGaurdAI

> The live project is a free permanent Vercel deployment — no laptop tunnel, no card, no separate
> backend server. The 3:26 video and the public repository show the same system working end to end,
> and the README includes the exact commands to reproduce every metric locally.
