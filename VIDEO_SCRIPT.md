# NutriGuard AI — Final 3-minute video script

One continuous recording. Start on the home page, run a real screening, open the PDF, then switch
to the technical pages for the dataset / model / live-backend proof.

**Links used (in this order)**

1. `https://evolve-late-vanish.ngrok-free.dev` — home page
2. `https://evolve-late-vanish.ngrok-free.dev/technical.html` — dataset, models, live checks
3. `https://evolve-late-vanish.ngrok-free.dev/system-check.html` — 3/3 PASS
4. `https://evolve-late-vanish.ngrok-free.dev/docs` — API schema

**Before recording**

- Full screen 1920×1080, browser zoom 100%, bookmarks bar hidden, other tabs closed.
- Microphone on, notifications off.
- Pre-open the PDF viewer so "Download PDF" has somewhere to appear.
- Never type a real name or email. Age 30, Female is enough.
- Say **"screening, not diagnosis"** at least twice.
- Do not show the old "risk index 48" card — that UI is gone.

---

## Timeline (3:00)

| Time | Screen | Do | Say |
| --- | --- | --- | --- |
| 0:00–0:10 | Home page | Do **not** scroll. | "This is NutriGuard AI. It estimates the risk of inadequate intake of eight nutrients from what a person actually eats — no blood test, no lab result." |
| 0:10–0:14 | Home page | Click **Start free screening**. | "One short questionnaire." |
| 0:14–0:24 | Step 1 · About you | Age `30`, Sex `Female`, household `4`, meals `3`, education `High school`. Click **Continue**. | "Three minutes, no account. Only dietary and basic demographic questions." |
| 0:24–0:40 | Step 2 · Foods you eat | Click: Rice = **Daily**, Eggs = **Weekly**, Meat = **Rarely**, Fish = **Rarely**, Lentils = **Most days**, Milk = **Rarely**, Leafy greens = **Weekly**, Fruit = **Weekly**. Then **Continue**. | "We ask about real foods — how often do you eat eggs, lentils, leafy greens — not milligrams of nutrients." |
| 0:40–0:48 | Step 3 · Diet pattern | Portion = **Medium**, supplements = **No**. **Continue**. | "Portion size and supplement use refine the estimate." |
| 0:48–0:54 | Step 4 · Optional context | Do not answer. **Continue**. | "This step is optional context. It never produces the nutrient estimate." |
| 0:54–1:00 | Step 5 · Review | Pause 2 seconds, then click **Get my result**. | "The backend converts these food answers into the features the models were trained on." |
| 1:00–1:20 | Results | Scroll slowly through the eight nutrient cards. Stop on Iron and Vitamin D. | "Eight models, one per nutrient: iron, folate, B12, vitamin D, vitamin C, vitamin A, B6 and calcium. Each shows a risk band, a model probability and the intake versus reference. Vitamin C is our strongest at 0.79 ROC-AUC. Vitamin D is weak at 0.66 and we say so." |
| 1:20–1:30 | Results | Click **Download PDF**, then bring the PDF window forward and show page 1 and the nutrient panel. | "It also downloads as a report. Again — a screening estimate, not a diagnosis." |
| 1:30–1:36 | Switch tab | Open `technical.html`. | "Now the engineering behind it." |
| 1:36–2:00 | technical.html · **01 Dataset** | Point at the file table, then the numbers 4,050 and 4,791. | "The AI is trained on public CDC NHANES data, two cycles: 2005–06 and 2007–08. We merge five modules on participant ID: demographics, both 24-hour food recalls, the total nutrient intake files, supplement use, and food security as context. Only people with two reliable recall days are kept — 4,050 adults in the first cycle and 4,791 in the second. No laboratory or biomarker file is downloaded anywhere." |
| 2:00–2:15 | technical.html · **02 Labels** | Point at the EAR table. | "Labels come from diet only: we average the two recall days and mark 1 when intake is below the Estimated Average Requirement — iron 11 mg for women, vitamin C 60, folate 320, and so on. Never a blood test." |
| 2:15–2:25 | technical.html · **03 Features + 04 Training** | Scroll through both. | "Seventeen features, including seven food-group day counts. One logistic regression per nutrient, 80/20 stratified split, seed 42, threshold tuned only on training folds." |
| 2:25–2:40 | technical.html · **05 Metrics + 06 External validation** | Scroll to the external validation table. | "Held-out ROC-AUC is 0.66 to 0.79. Then we froze the 2005–06 models and tested them on the independent 2007–08 round with no retraining — seven of eight kept 0.72 to 0.80." |
| 2:40–2:50 | technical.html · **07 Live backend** | Wait for the three green **PASS** badges, then open `/docs` for 3 seconds. | "This is live: health check, eight registered nutrient models, and a real screening request returning eight trained estimates." |
| 2:50–3:00 | system-check.html | Show **3/3 PASS** in one frame. | "All three checks pass. It's a screening tool, not a medical diagnosis — the sample is US, so South Asian validation is still open." |

---

## Fallback lines

- **API slow / FAIL badge:** "The tunnel is on a laptop — the offline estimator covers this in the
  product, but here I'm showing the trained models." Then refresh once.
- **PDF takes a second:** keep talking — "the PDF engine is preloaded, it opens instantly in the app."
- **If asked for one number:** ROC-AUC 0.785 (vitamin C) and 7 of 8 models externally validated.

## Do not say

- "diagnose", "deficiency", "detects", "90% accurate", "blood level"
- "food insecurity is the target" — it is only secondary context.

## After recording

Send the file or link. It replaces the technical placeholder and the 1-minute demo stays on the home
page.
