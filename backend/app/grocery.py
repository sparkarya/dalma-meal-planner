"""Builds the grocery list from a plan in code (not by the LLM), so totals are exact."""
from collections import defaultdict

from .schema import CATEGORIES


def build_grocery(plan: dict) -> list[dict]:
    totals: dict[tuple[str, str, str], float] = defaultdict(float)
    for day in plan["days"]:
        for meal in day["meals"]:
            for ing in meal["ingredients"]:
                key = (ing["name"].strip().lower(), ing["unit"], ing["category"])
                totals[key] += ing["quantity"]
    items = [
        {"name": name.title(), "quantity": round(qty, 1), "unit": unit, "category": cat}
        for (name, unit, cat), qty in totals.items()
    ]
    return sorted(items, key=lambda i: (CATEGORIES.index(i["category"]), i["name"]))
