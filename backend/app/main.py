"""NutriGuard AI - FastAPI backend.

Endpoints
---------
GET  /api/health         service + model status
GET  /api/model          model card (metrics, limitations)
GET  /api/food-groups    questionnaire food-group catalogue
POST /api/screening      run a screening and return risk + factors + recommendations
"""

import os
from typing import List

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse

from .schemas import FoodGroup, ScreeningRequest, ScreeningResponse
from .services import engine

app = FastAPI(
    title="NutriGuard AI API",
    version="1.0.0",
    description="Early nutritional risk screening from dietary intake patterns. Screening estimate only.",
)

# Local defaults plus any production frontend origins supplied at deploy time.
# Example: NUTRIGUARD_CORS_ORIGINS=https://nutriguard.vercel.app
default_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
]
extra_origins = [
    origin.strip()
    for origin in os.environ.get("NUTRIGUARD_CORS_ORIGINS", "").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=default_origins + extra_origins,
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


@app.get("/", include_in_schema=False)
def root():
    return RedirectResponse(url="/docs")


@app.get("/api/health")
def health():
    card = engine.model_card()
    return {
        "status": "ok",
        "service": "nutriguard-ai",
        "version": "1.0.0",
        "trained_model_loaded": card["trained"],
        "task": card["task"],
        "disclaimer": card["disclaimer"],
    }


@app.get("/api/model")
def model_card():
    return engine.model_card()


@app.get("/api/food-groups", response_model=List[FoodGroup])
def food_groups():
    return engine.FOOD_GROUPS


@app.post("/api/screening", response_model=ScreeningResponse)
def screening(payload: ScreeningRequest):
    """Validate questionnaire answers and return a screening estimate."""
    return engine.screen(payload)
