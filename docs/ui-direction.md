# NutriGuard AI - UI Direction

## Goal
Design a clean, trustworthy healthcare screening experience that feels professional, explains risk clearly, and stays clinically honest. The UI should support the hackathon judging criteria: clear demo, clinical honesty, and a working AI pipeline.

## Recommended Product Flow
1. **Landing / Trust**
   - Clear value proposition: "Screen dietary diversity and affordability-related nutrition risk."
   - Prominent disclaimer: screening tool, not medical diagnosis.
   - Simple CTA: "Start Screening".
   - Show what the tool does, what it does not do, and who it is for.

2. **Questionnaire**
   - Multi-step form, not one long page.
   - Progress indicator (e.g., Step 2 of 4).
   - Sections: basic profile, dietary diversity, food affordability/access, relevant symptoms/context.
   - Plain-language questions, optional helper text, mobile-friendly inputs.
   - Review step before submitting.

3. **Results Dashboard**
   - Risk category badge: Low / Moderate / High dietary diversity risk (final label depends on dataset/model).
   - Confidence/score context only if supported by evaluation; avoid fake precision.
   - Top contributing factors with plain explanations.
   - "Why this result?" section tied to user answers/model features.
   - Clear next steps and limitation note.

4. **Recommendations**
   - Affordable, culturally relevant, evidence-based food suggestions.
   - Group by goal/problem: improve diversity, protein sources, iron-rich foods, budget swaps.
   - Show practical actions, not medical prescriptions.
   - Include source references (WHO/FAO/local guidance).

## Visual Direction
- **Tone**: calm, clinical, modern, accessible.
- **Palette**: white/off-white background, deep teal or blue-green primary, muted slate text, restrained amber/red only for risk states.
- **Typography**: clean sans-serif; strong hierarchy; large readable body text.
- **Layout**: card-based dashboard, generous spacing, simple icons, no clutter.
- **Trust cues**: disclaimer banner, source citations, "how it works", privacy note, last-updated/data-source note where relevant.

## UI Patterns To Borrow
- **Step-based assessment flow**: like NutriScan/NutritionAdvisor style questionnaire, but simpler and clinically framed.
- **Patient-friendly dashboard**: clear summary card + contributing factors + recommendations, inspired by health dashboards on Dribbble/Behance.
- **Actionable insights**: avoid dense medical charts; use plain cards, progress bars, and short explanations.

## Avoid
- No diagnosis language ("you have deficiency/disease").
- No fake AI certainty, medical imagery, or dark-pattern urgency.
- No complex clinician analytics unless they support the user story.
- No face/nail scan or biometric claims - NutriGuard is questionnaire-based screening.

## Inspiration Links
- AI Healthcare Dashboard (Figma): https://www.figma.com/community/file/1674319551530355514/ai-healthcare-dashboard
- Health Analytics Dashboard (Dribbble): https://dribbble.com/services/146924-Health-Analytics-Dashboard
- Diagnosync Patient Overview (Dribbble): https://dribbble.com/shots/26431481-Diagnosync-Dashboard-Patient-Overview-at-a-Glance
- Mediscan AI concept (Devpost): https://devpost.com/software/nurtiscan - useful for scan-to-result flow, but our product must stay questionnaire-based and non-diagnostic.
- NutritionAdvisor (GitHub): https://github.com/Buzz-brain/nutritionadvisor - good reference for step-by-step quiz and rule-based results.

## MVP Screens For Hackathon
1. Landing page with disclaimer and CTA.
2. 3-4 step questionnaire.
3. Result page/dashboard: risk level, contributing factors, recommendations, disclaimer.
4. Optional: About/Methodology page with dataset, model metrics, and limitations.

## Frontend Implementation Notes
- React + JavaScript + Tailwind CSS.
- Reusable components: `RiskBadge`, `FactorCard`, `RecommendationCard`, `ProgressStepper`, `DisclaimerBanner`.
- Keep API contract simple: submit answers -> receive `{ risk_level, score?, factors[], recommendations[], disclaimer, model_info? }`.
- Design mobile first; results dashboard should stack cleanly on small screens.
