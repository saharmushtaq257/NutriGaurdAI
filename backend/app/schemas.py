"""Request/response schemas for the NutriGuard AI API."""

from typing import List, Literal, Optional

from pydantic import BaseModel, Field, field_validator

FOOD_GROUP_IDS = {
    "grains", "legumes", "dairy", "meat", "dark_leafy",
    "vitamin_a", "other_veg", "fruit", "nuts", "oils",
}

SYMPTOMS = {
    "Fatigue", "Hair loss", "Brittle nails", "Pale skin",
    "Mouth sores", "Poor wound healing",
}


class ScreeningRequest(BaseModel):
    """Answers collected by the questionnaire."""

    age: int = Field(..., ge=1, le=120, description="Age in years")
    sex: Literal["female", "male", "other"] = Field(..., description="Sex")
    household_size: Optional[int] = Field(default=None, ge=1, le=50)
    education: Optional[int] = Field(default=3, ge=1, le=5, description="Highest education level, 1-5")
    meals_per_day: int = Field(default=3, ge=0, le=10)
    food_groups: List[str] = Field(..., min_length=1, description="Food group ids eaten regularly")
    fruits_veg: Literal["daily", "sometimes", "rarely"] = "sometimes"
    protein_frequency: Literal["daily", "sometimes", "rarely"] = "sometimes"
    affordability: Literal["never", "sometimes", "often"] = "never"
    skip_meals: bool = False
    access: Literal["easy", "moderate", "difficult"] = "easy"
    symptoms: List[str] = Field(default_factory=list)
    # New optional fields for nutrient-specific models. Old clients keep working.
    portion_size: Literal["small", "medium", "large"] = "medium"
    supplement_use: bool = False

    @field_validator("food_groups")
    @classmethod
    def _valid_groups(cls, v: List[str]) -> List[str]:
        cleaned = []
        for g in v:
            g = str(g).strip().lower()
            if g not in FOOD_GROUP_IDS:
                raise ValueError(f"Unknown food group '{g}'")
            if g not in cleaned:
                cleaned.append(g)
        return cleaned

    @field_validator("symptoms")
    @classmethod
    def _valid_symptoms(cls, v: List[str]) -> List[str]:
        # Symptoms are optional context; unknown values are ignored rather than rejected.
        return [s for s in v if s in SYMPTOMS]


class Factor(BaseModel):
    name: str
    detail: str
    severity: Literal["high", "medium", "low"]
    weight: float


class Recommendation(BaseModel):
    title: str
    text: str
    tag: str
    foods: List[str] = Field(default_factory=list)


class NutrientRisk(BaseModel):
    key: str
    label: str
    risk: Literal["Low", "Moderate", "High"]
    estimated: float
    reference: float
    unit: str
    coverage: float
    coverage_pct: int
    missing_sources: List[str] = Field(default_factory=list)
    note: str
    source: Literal["trained_nutrient_model", "intake_estimate"] = "intake_estimate"
    probability: Optional[float] = Field(default=None, ge=0.0, le=1.0)
    cycle: Optional[str] = None


class ModelInfo(BaseModel):
    name: str
    version: str
    kind: Literal["trained_ml", "rule_engine"]
    dataset: str
    metrics: Optional[dict] = None
    notes: Optional[str] = None


class ScreeningResponse(BaseModel):
    risk_level: Literal["Low", "Moderate", "High"]
    risk_score: int = Field(..., ge=0, le=100)
    diversity_score: int = Field(..., ge=0, le=10, description="Food groups selected, out of 10")
    diversity_band: Literal["Low", "Moderate", "Good"]
    screen_basis: Literal["questionnaire_score", "model_estimate"] = "questionnaire_score"
    probability: Optional[float] = Field(default=None, ge=0.0, le=1.0, description="Primary trained-model estimate when available")
    target: str
    factors: List[Factor]
    nutrient_risks: List[NutrientRisk]
    nutrient_basis: Literal["trained_nutrient_model", "intake_estimate"] = "intake_estimate"
    recommendations: List[Recommendation]
    model: ModelInfo
    disclaimer: str
    offline: bool = False


class FoodGroup(BaseModel):
    id: str
    label: str
    example: str
    nutrient: str
