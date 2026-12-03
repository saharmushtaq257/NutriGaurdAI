# NutriGuard AI — Final 3-minute video script (4 links)

One continuous recording, 1920×1080, browser zoom 100%, bookmarks bar hidden.
Total runtime is exactly **3:00**: **1:30 on the app**, then **0:30 on each of the other three links**.

**The 4 links, in recording order**

1. App + screening — `https://evolve-late-vanish.ngrok-free.dev/`
2. Technical walkthrough — `https://evolve-late-vanish.ngrok-free.dev/technical.html`
3. Live proof — `https://evolve-late-vanish.ngrok-free.dev/system-check.html`
4. API health — `https://evolve-late-vanish.ngrok-free.dev/api/health`

**Before recording**

- Open link 1 and pre-open the PDF viewer in a second window.
- Notifications off, microphone on, other tabs closed.
- Never type a real name or email. Age 30, Female is enough.
- Say **"screening, not diagnosis"** twice — once on results, once at the end.
- Do not show the old "risk index 48" card — that UI is gone.

---

## 0:00–1:30 · Link 1 — App + full screening (90 sec)

| Time | Screen | Do | Say |
| --- | --- | --- | --- |
| 0:00–0:12 | Home page | Do not scroll. | "This is NutriGuard AI. It estimates the risk of inadequate intake of eight nutrients from what a person actually eats — no blood test, no lab result." |
| 0:12–0:18 | Home page | Click **Start free screening**. | "One short questionnaire, about three minutes, no account." |
| 0:18–0:32 | Step 1 · About you | Age `30`, Sex `Female`, household `4`, meals `3`, education `High school`. Click **Continue**. | "Only basic demographics and diet. Nothing identifying." |
| 0:32–0:52 | Step 2 · Foods you eat | Rice **Daily**, Eggs **Weekly**, Meat **Rarely**, Fish **Rarely**, Lentils **Most days**, Milk **Rarely**, Leafy greens **Weekly**, Fruit **Weekly**. Click **Continue**. | "We ask about real foods — how often do you eat eggs, lentils, leafy greens — not milligrams of nutrients." |
| 0:52–1:00 | Step 3 · Diet pattern | Portion **Medium**, supplements **No**. Click **Continue**. | "Portion size and supplement use refine the estimate." |
| 1:00–1:05 | Step 4 · Optional context | Do not answer. Click **Continue**. | "This step is optional context. It never produces the nutrient estimate." |
| 1:05–1:10 | Step 5 · Review | Pause 2 seconds, then click **Get my result**. | "The backend converts these food answers into the features the models were trained on." |
| 1:10–1:25 | Results | Scroll slowly through the eight nutrient cards. Stop on **Iron** and **Vitamin D**. | "Eight models, one per nutrient: iron, folate, B12, vitamin D, vitamin C, vitamin A, B6 and calcium. Each shows a risk band, a model probability and intake versus reference. Vitamin C is our strongest at 0.79 ROC-AUC. Vitamin D is weak at 0.66 and we say so." |
| 1:25–1:30 | Results | Click **Download PDF**, bring the PDF forward, show page 1. | "It also downloads as a report. Again — a screening estimate, not a diagnosis." |

---

## 1:30–2:00 · Link 2 — technical.html (30 sec)

Open `technical.html` and scroll once, slowly, from **01 Dataset** to **06 External validation**.

**Say (about 30 seconds):**

> "The AI is trained on public CDC NHANES data, two cycles, 2005–06 and 2007–08. We merge five modules on participant ID: demographics, both 24-hour recalls, total nutrient intake, supplement use, and food security as context. Only people with two reliable recall days are kept — 4,050 adults in the first cycle, 4,791 in the second. No laboratory or biomarker file is used anywhere. Labels come from diet only: below the Estimated Average Requirement. Seventeen features, one logistic regression per nutrient, 80/20 stratified split, seed 42. Held-out ROC-AUC is 0.66 to 0.79. Then we froze the 2005–06 models and tested them on 2007–08 with no retraining — seven of eight kept 0.72 to 0.80."

**Point at:** the dataset table, the 4,050 / 4,791 numbers, the EAR table, and the external-validation table.

---

## 2:00–2:30 · Link 3 — system-check.html (30 sec)

Open `system-check.html` and wait for the three green badges.

**Say (about 30 seconds):**

> "This is the live proof, not a screenshot. Check one: the backend is reachable and returns status OK. Check two: all eight nutrient-specific trained models are loaded, and the diversity model reports a 0.779 ROC-AUC. Check three: a real screening request goes end-to-end and comes back with eight trained nutrient estimates — not the rule-based fallback. Three out of three pass."

**Point at:** each check as you name it, then hold on **3/3 PASS** for two seconds.

---

## 2:30–3:00 · Link 4 — API health (30 sec)

Open `https://evolve-late-vanish.ngrok-free.dev/api/health`. Read the JSON, then optionally open `/docs` for the last 3 seconds.

**Say (about 30 seconds):**

> "And here is the API itself. Status OK, service NutriGuard AI, version 1.0, trained model loaded true. The task is nutrient-specific inadequate-intake screening from reported dietary intake. No biomarkers, no diagnosis. The same FastAPI service powers the questionnaire, the PDF report and this health check. It is a screening tool, not a medical diagnosis — and because the training sample is US NHANES, South Asian validation is still open."

**Optional last 3 seconds:** flash `/docs` so the API schema is visible, then stop.

---

## Fallback lines

- **API slow / FAIL badge:** "The tunnel is on a laptop — the product's offline estimator covers this — but here I'm showing the trained models." Refresh once.
- **PDF takes a second:** keep talking — "the PDF engine is preloaded, it opens instantly in the app."
- **If asked for one number:** ROC-AUC 0.785 for vitamin C, and 7 of 8 models externally validated.

## Do not say

- "diagnose", "deficiency", "detects", "90% accurate", "blood level"
- "food insecurity is the target" — it is only secondary context.
