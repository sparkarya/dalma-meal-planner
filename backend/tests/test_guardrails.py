import copy

import pytest

from app.guardrails import find_allergen, total_cost, validate_plan
from app.llm import MockProvider
from app.models import PlanRequest


def make_req(**kw):
    base = {"people": 2, "diet": "non-vegetarian", "weekly_budget_inr": 20000, "max_prep_minutes": 60, "seed": 1}
    base.update(kw)
    return PlanRequest(**base)


@pytest.fixture
def good_plan():
    return MockProvider().generate(make_req())


def test_mock_plan_passes_its_own_request(good_plan):
    assert validate_plan(good_plan, make_req()) == []


@pytest.mark.parametrize("text,allergen,expected", [
    ("paneer", "dairy", "paneer"),
    ("coconut milk", "dairy", None),
    ("eggplant", "egg", None),
    ("eggs", "egg", "eggs"),
    ("groundnuts", "peanut", "groundnuts"),
    ("peanut butter", "dairy", None),
    ("whole wheat flour", "gluten", "wheat"),
    ("rice", "gluten", None),
    ("tofu", "soy", "tofu"),
])
def test_find_allergen(text, allergen, expected):
    assert find_allergen(text, allergen) == expected


def test_detects_allergen_in_ingredient(good_plan):
    plan = copy.deepcopy(good_plan)
    plan["days"][0]["meals"][0]["ingredients"][0]["name"] = "fresh paneer"
    plan["days"][0]["meals"][0]["allergens"] = []
    violations = validate_plan(plan, make_req(allergies=["dairy"]))
    assert any("dairy" in v and "paneer" in v for v in violations)


def test_detects_undeclared_diet_violation(good_plan):
    plan = copy.deepcopy(good_plan)
    plan["days"][1]["meals"][1]["ingredients"][0]["name"] = "chicken"
    violations = validate_plan(plan, make_req(diet="vegetarian", weekly_budget_inr=20000))
    assert any("not vegetarian" in v for v in violations)


def test_vegan_rejects_honey_and_ghee(good_plan):
    plan = copy.deepcopy(good_plan)
    plan["days"][2]["meals"][0]["ingredients"][0]["name"] = "honey"
    plan["days"][2]["meals"][1]["ingredients"][0]["name"] = "ghee"
    violations = validate_plan(plan, make_req(diet="vegan"))
    assert sum("not vegan" in v for v in violations) >= 2


def test_prep_time_limit(good_plan):
    plan = copy.deepcopy(good_plan)
    plan["days"][0]["meals"][2]["prep_minutes"] = 120
    assert any("prep" in v for v in validate_plan(plan, make_req(max_prep_minutes=60)))


def test_budget_limit(good_plan):
    cost = total_cost(good_plan)
    violations = validate_plan(good_plan, make_req(weekly_budget_inr=int(cost) - 100))
    assert any(v.startswith("budget") for v in violations)


def test_schema_errors_short_circuit():
    violations = validate_plan({"days": []}, make_req())
    assert violations and all(v.startswith("schema") for v in violations)


def test_non_dict_plan_rejected():
    assert validate_plan(["nope"], make_req())  # type: ignore[arg-type]


def test_duplicate_day_rejected(good_plan):
    plan = copy.deepcopy(good_plan)
    plan["days"][1]["day"] = "Mon"
    assert any("Mon..Sun" in v for v in validate_plan(plan, make_req()))


def test_wrong_meal_mix_rejected(good_plan):
    plan = copy.deepcopy(good_plan)
    plan["days"][0]["meals"][1]["type"] = "breakfast"
    assert any("exactly one breakfast" in v for v in validate_plan(plan, make_req()))
