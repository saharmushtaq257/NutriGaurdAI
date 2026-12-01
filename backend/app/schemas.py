"""Request/response schemas for the NutriGuard AI API."""

from typing import Dict, List, Literal, Optional

from pydantic import BaseModel, Field, field_validator, model_validator

from .foods import (
    FOOD_ITEM_IDS, FRUIT_VEG_ITEMS, PROTEIN_ITEMS,
    food_groups_from_items, frequency_from_items,
)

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
    # New: how often each specific food is eaten. This is the primary diet
    # question in the questionnaire ("how often do you eat eggs?").
    food_frequency: Dict[str, Literal["daily", "most_days", "weekly", "rarely"]] = Field(
        default_factory=dict,
        description="How often each specific food is eaten. Keys are food-item ids.",
    )
    food_groups: List[str] = Field(
        default_factory=list,
        description="Food group ids eaten regularly. Derived from food_frequency when omitted.",
    )
    fruits_veg: Literal["daily", "sometimes", "rarely"] = "sometimes"
    protein_frequency: Literal["daily", "sometimes", "rarely"] = "sometimes"
    affordability: Literal["never", "sometimes", "often"] = "never"
    skip_meals: bool = False
    access: Literal["easy", "moderate", "difficult"] = "easy"
    symptoms: List[str] = Field(default_factory=list)
    # New optional fields for nutrient-specific models. Old clients keep working.
    portion_size: Literal["small", "medium", "large"] = "medium"
    supplement_use: bool = False

    @field_validator("food_frequency")
    @classmethod
    def _valid_food_items(cls, v: Dict[str, str]) -> Dict[str, str]:
        # Unknown keys are dropped so an older/newer client never breaks a request.
        return {str(k).strip().lower(): str(val).strip().lower()
                for k, val in (v or {}).items()
                if str(k).strip().lower() in FOOD_ITEM_IDS}

    @model_validator(mode="after")
    def _fill_from_food_frequency(self):
        """Derive coarse answers when the client sends only specific foods."""
        if self.food_frequency:
            if not self.food_groups:
                self.food_groups = food_groups_from_items(self.food_frequency)
            if self.fruits_veg == "sometimes" and "fruits_veg" not in self.model_fields_set:
                self.fruits_veg = frequency_from_items(self.food_frequency, FRUIT_VEG_ITEMS)
            if self.protein_frequency == "sometimes" and "protein_frequency" not in self.model_fields_set:
                self.protein_frequency = frequency_from_items(self.food_frequency, PROTEIN_ITEMS)
        if not self.food_groups:
            raise ValueError(
                "Send at least one food group or answer the food-frequency questions."
            )
        return self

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
