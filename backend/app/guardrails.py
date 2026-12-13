"""Deterministic checks applied to every plan, whatever produced it.

The LLM is treated as an untrusted component: schema, allergen, diet, prep-time
and budget rules are enforced here in plain code and violations are returned as
human-readable strings so they can be fed back to the model for a retry.
"""
import re

from jsonschema import Draft7Validator

from .models import PlanRequest
from .schema import DAYS, PLAN_SCHEMA

MAX_REPORTED = 12

ALLERGEN_KEYWORDS = {
    "peanut": ["peanut", "groundnut", "moongphali"],
    "tree nut": ["almond", "cashew", "walnut", "pistachio", "hazelnut", "pecan", "macadamia", "tree nut"],
    "dairy": ["milk", "paneer", "ghee", "curd", "yogurt", "yoghurt", "dahi", "butter", "buttermilk",
              "cheese", "cream", "khoya", "whey", "lassi", "raita"],
    "egg": ["egg", "omelette", "omelet", "mayonnaise"],
    "gluten": ["wheat", "atta", "maida", "roti", "chapati", "paratha", "bread", "toast", "semolina",
               "suji", "rava", "barley", "rye", "pasta", "noodle", "oat", "naan", "pav"],
    "soy": ["soy", "soya", "tofu", "edamame", "tempeh"],
    "fish": ["fish", "rohu", "hilsa", "salmon", "tuna", "pomfret", "bhetki", "anchovy", "machha", "catla"],
    "shellfish": ["prawn", "shrimp", "crab", "lobster", "oyster", "mussel", "clam", "squid"],
    "sesame": ["sesame", "til", "tahini", "gingelly"],
}

# Phrases that contain an allergen keyword but are not the allergen itself.
SAFE_PHRASES = {
    "dairy": ["coconut milk", "almond milk", "soy milk", "oat milk", "peanut butter",
              "almond butter", "cocoa butter"],
    "soy": [],
}

MEAT_WORDS = ["chicken", "mutton", "lamb", "beef", "pork", "bacon", "ham", "meat", "keema", "kebab",
              "turkey", "duck"] + ALLERGEN_KEYWORDS["fish"] + ALLERGEN_KEYWORDS["shellfish"]
EGG_WORDS = ALLERGEN_KEYWORDS["egg"]
DAIRY_WORDS = ALLERGEN_KEYWORDS["dairy"] + ["honey"]

# diet -> word groups that are NOT allowed
DIET_BANS = {
    "vegan": [("meat", MEAT_WORDS), ("egg", EGG_WORDS), ("dairy/honey", DAIRY_WORDS)],
    "vegetarian": [("meat", MEAT_WORDS), ("egg", EGG_WORDS)],
    "eggetarian": [("meat", MEAT_WORDS)],
    "non-vegetarian": [],
}


def _pattern(words: list[str]) -> re.Pattern:
    alternation = "|".join(sorted((re.escape(w) for w in words), key=len, reverse=True))
    return re.compile(rf"\b(?:{alternation})s?\b", re.IGNORECASE)


_ALLERGEN_RE = {name: _pattern(words) for name, words in ALLERGEN_KEYWORDS.items()}
_DIET_RE = {
    diet: [(label, _pattern(words)) for label, words in bans] for diet, bans in DIET_BANS.items()
}


def find_allergen(text: str, allergen: str) -> str | None:
    """Return the matched keyword if `text` mentions `allergen`, else None."""
    cleaned = text.lower()
    for phrase in SAFE_PHRASES.get(allergen, []):
        cleaned = cleaned.replace(phrase, " ")
    match = _ALLERGEN_RE[allergen].search(cleaned)
    return match.group(0) if match else None


def _schema_errors(plan: dict) -> list[str]:
    errors = sorted(Draft7Validator(PLAN_SCHEMA).iter_errors(plan), key=lambda e: list(e.path))
    out = []
    for err in errors[:5]:
        where = "/".join(str(p) for p in err.path) or "root"
        out.append(f"schema: {where}: {err.message[:120]}")
    return out


def validate_plan(plan: dict, req: PlanRequest) -> list[str]:
    """Return a list of violations; an empty list means the plan is acceptable."""
    if not isinstance(plan, dict):
        return ["schema: root: plan must be a JSON object"]
    errors = _schema_errors(plan)
    if errors:
        return errors

    violations: list[str] = []
    day_names = [d["day"] for d in plan["days"]]
    if sorted(day_names, key=DAYS.index) != DAYS or len(set(day_names)) != 7:
        violations.append("days: must contain each of Mon..Sun exactly once")

    total_cost = 0.0
    for day in plan["days"]:
        types = sorted(m["type"] for m in day["meals"])
        if types != ["breakfast", "dinner", "lunch"]:
            violations.append(f"{day['day']}: needs exactly one breakfast, lunch and dinner")
        for meal in day["meals"]:
            label = f"{day['day']} {meal['type']} '{meal['name']}'"
            total_cost += meal["cost_inr"]
            if meal["prep_minutes"] > req.max_prep_minutes:
                violations.append(
                    f"{label}: prep {meal['prep_minutes']} min exceeds limit {req.max_prep_minutes}"
                )
            texts = [meal["name"]] + [i["name"] for i in meal["ingredients"]]
            for allergen in req.allergies:
                if allergen in meal["allergens"]:
                    violations.append(f"{label}: declares allergen '{allergen}'")
                    continue
                for text in texts:
                    hit = find_allergen(text, allergen)
                    if hit:
                        violations.append(f"{label}: contains {allergen} ('{hit}' in '{text}')")
                        break
            for ban_label, regex in _DIET_RE[req.diet.value]:
                for text in texts:
                    hit = regex.search(text.lower())
                    if hit:
                        violations.append(
                            f"{label}: not {req.diet.value} ({ban_label}: '{hit.group(0)}' in '{text}')"
                        )
                        break

    if total_cost > req.weekly_budget_inr:
        violations.append(
            f"budget: total ₹{total_cost:.0f} exceeds weekly budget ₹{req.weekly_budget_inr}"
        )
    return violations[:MAX_REPORTED]


def total_cost(plan: dict) -> float:
    return round(sum(m["cost_inr"] for d in plan["days"] for m in d["meals"]), 2)
