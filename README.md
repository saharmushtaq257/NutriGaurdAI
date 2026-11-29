# NutriGuard AI

NutriGuard AI is a hackathon project for screening potential dietary diversity and affordability-related nutritional risk. It is a **screening tool, not a medical diagnosis**.

## Team Plan
- **AI/ML**: dataset selection, cleaning, baseline/evaluation, prediction function.
- **Frontend**: React + JavaScript + Tailwind CSS questionnaire and results dashboard.
- **Research + Backend**: nutrition research, evidence-based recommendations, FastAPI API, integration.

## Stack
- Frontend: React + JavaScript + Tailwind CSS
- Backend: Python + FastAPI
- AI/ML: Python + Scikit-learn
- Database: PostgreSQL or SQLite

## Current Status
Project folder initialized. Waiting for:
- Sahar: 2-3 suitable public datasets, questionnaire draft, WHO/FAO guidance, affordable recommendations.
- Khizar: dataset review, cleaning/preprocessing, ML approach recommendation.

## Planned Structure
```text
NutriGuardAI/
  frontend/        # React + Tailwind UI
  backend/         # FastAPI API
  ml/              # dataset prep, training, evaluation, prediction
  docs/            # research, UI direction, API notes
  data/
    raw/           # original datasets (not committed)
    processed/     # cleaned datasets (not committed)
```

## Key Constraint
If the selected dataset measures dietary diversity or food insecurity, NutriGuard should report **dietary diversity/food insecurity risk** - not vitamin or mineral deficiency diagnosis.
