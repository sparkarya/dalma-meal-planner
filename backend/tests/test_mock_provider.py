import itertools

import pytest

from app.guardrails import validate_plan
from app.llm import InvalidModelOutput, MockProvider, NoFeasiblePlan, parse_json_object
from app.models import ALLERGENS, PlanRequest


@pytest.mark.parametrize("diet", ["vegan", "vegetarian", "eggetarian", "non-vegetarian"])
@pytest.mark.parametrize("allergies", [[], ["dairy"], ["gluten", "soy"], ["peanut", "egg"],
                                       ["fish", "shellfish", "sesame", "tree nut"]])
def test_every_generated_plan_passes_guardrails(diet, allergies):
    req = PlanRequest(people=3, diet=diet, allergies=allergies, weekly_budget_inr=15000,
                      max_prep_minutes=60, seed=3)
    assert validate_plan(MockProvider().generate(req), req) == []


def test_each_single_allergen_is_respected():
    for allergen, diet in itertools.product(ALLERGENS, ["vegan", "non-vegetarian"]):
        req = PlanRequest(people=2, diet=diet, allergies=[allergen], weekly_budget_inr=15000,
                          max_prep_minutes=60, seed=11)
        assert validate_plan(MockProvider().generate(req), req) == [], (allergen, diet)


def test_same_seed_is_deterministic():
    req = PlanRequest(seed=5)
    assert MockProvider().generate(req) == MockProvider().generate(req)


def test_tight_budget_swaps_to_cheaper_meals():
    loose = PlanRequest(people=1, diet="non-vegetarian", weekly_budget_inr=20000, seed=2)
    tight = PlanRequest(people=1, diet="non-vegetarian", weekly_budget_inr=1000, seed=2)
    def cost(p):
        return sum(m["cost_inr"] for d in p["days"] for m in d["meals"])

    assert cost(MockProvider().generate(tight)) <= 1000 < cost(MockProvider().generate(loose))


def test_impossible_budget_raises():
    with pytest.raises(NoFeasiblePlan):
        MockProvider().generate(PlanRequest(people=12, weekly_budget_inr=300, seed=1))


def test_impossible_prep_time_raises():
    with pytest.raises(NoFeasiblePlan):
        MockProvider().generate(PlanRequest(max_prep_minutes=10, seed=1))


def test_parse_json_object_strips_fences():
    assert parse_json_object('```json\n{"a": 1}\n```') == {"a": 1}


@pytest.mark.parametrize("bad", ["not json", "[1, 2]", ""])
def test_parse_json_object_rejects_garbage(bad):
    with pytest.raises(InvalidModelOutput):
        parse_json_object(bad)
