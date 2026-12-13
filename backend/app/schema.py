"""JSON Schema that every generated meal plan must satisfy."""
from .models import ALLERGENS

DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
SLOTS = ["breakfast", "lunch", "dinner"]
CATEGORIES = ["produce", "grains", "pulses", "dairy", "protein", "spices", "pantry", "other"]
UNITS = ["g", "ml", "pcs", "tbsp", "tsp"]

_ingredient = {
    "type": "object",
    "additionalProperties": False,
    "required": ["name", "quantity", "unit", "category"],
    "properties": {
        "name": {"type": "string", "minLength": 1, "maxLength": 60},
        "quantity": {"type": "number", "exclusiveMinimum": 0},
        "unit": {"enum": UNITS},
        "category": {"enum": CATEGORIES},
    },
}

_meal = {
    "type": "object",
    "additionalProperties": False,
    "required": ["type", "name", "prep_minutes", "cost_inr", "ingredients", "allergens"],
    "properties": {
        "type": {"enum": SLOTS},
        "name": {"type": "string", "minLength": 1, "maxLength": 80},
        "prep_minutes": {"type": "integer", "minimum": 1, "maximum": 240},
        "cost_inr": {"type": "number", "minimum": 0},
        "ingredients": {"type": "array", "minItems": 1, "maxItems": 20, "items": _ingredient},
        "allergens": {"type": "array", "items": {"enum": ALLERGENS}},
    },
}

PLAN_SCHEMA = {
    "$schema": "http://json-schema.org/draft-07/schema#",
    "type": "object",
    "additionalProperties": False,
    "required": ["days"],
    "properties": {
        "days": {
            "type": "array",
            "minItems": 7,
            "maxItems": 7,
            "items": {
                "type": "object",
                "additionalProperties": False,
                "required": ["day", "meals"],
                "properties": {
                    "day": {"enum": DAYS},
                    "meals": {"type": "array", "minItems": 3, "maxItems": 3, "items": _meal},
                },
            },
        }
    },
}
