"""Request/response models for the Dalma API."""
from enum import Enum

from pydantic import BaseModel, Field, field_validator

ALLERGENS = ["peanut", "tree nut", "dairy", "egg", "gluten", "soy", "fish", "shellfish", "sesame"]


class Diet(str, Enum):
    vegan = "vegan"
    vegetarian = "vegetarian"
    eggetarian = "eggetarian"
    non_vegetarian = "non-vegetarian"


class PlanRequest(BaseModel):
    people: int = Field(2, ge=1, le=12)
    diet: Diet = Diet.vegetarian
    allergies: list[str] = Field(default_factory=list)
    weekly_budget_inr: int = Field(3000, ge=300, le=100000)
    max_prep_minutes: int = Field(45, ge=10, le=180)
    notes: str = Field("", max_length=200)
    seed: int | None = Field(None, description="Deterministic seed for the offline provider")

    @field_validator("allergies")
    @classmethod
    def _check_allergies(cls, value: list[str]) -> list[str]:
        cleaned = sorted({a.strip().lower() for a in value})
        unknown = [a for a in cleaned if a not in ALLERGENS]
        if unknown:
            raise ValueError(f"unsupported allergen(s): {', '.join(unknown)}")
        return cleaned

    @field_validator("notes")
    @classmethod
    def _strip_control_chars(cls, value: str) -> str:
        return "".join(ch for ch in value if ch.isprintable()).strip()


class PlanRecord(BaseModel):
    id: str
    created_at: str
    request: PlanRequest
    plan: dict
    grocery: list[dict]
    summary: dict
