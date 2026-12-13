import copy

import pytest

from app.llm import ClaudeProvider, InvalidModelOutput, MockProvider
from app.service import PlanGenerationError, generate_plan


class ScriptedProvider:
    """Returns pre-baked outputs in order; records the feedback it was given."""

    name = "scripted"

    def __init__(self, outputs):
        self.outputs = list(outputs)
        self.feedback_seen = []

    def generate(self, req, feedback=None):
        self.feedback_seen.append(feedback)
        out = self.outputs.pop(0)
        if isinstance(out, Exception):
            raise out
        return out


def test_first_attempt_success(req):
    result = generate_plan(req, MockProvider())
    assert result["summary"]["attempts"] == 1 and result["summary"]["within_budget"]
    assert len(result["plan"]["days"]) == 7 and result["grocery"]


def test_retry_receives_violation_feedback(req):
    good = MockProvider().generate(req)
    bad = copy.deepcopy(good)
    bad["days"][0]["meals"][0]["prep_minutes"] = 200
    provider = ScriptedProvider([bad, good])
    result = generate_plan(req, provider)
    assert result["summary"]["attempts"] == 2
    assert provider.feedback_seen[0] is None
    assert any("prep" in line for line in provider.feedback_seen[1])


def test_unparseable_output_is_retried(req):
    good = MockProvider().generate(req)
    provider = ScriptedProvider([InvalidModelOutput("output was not valid JSON"), good])
    assert generate_plan(req, provider)["summary"]["attempts"] == 2


def test_gives_up_after_max_attempts(req):
    provider = ScriptedProvider([{"days": []}] * 3)
    with pytest.raises(PlanGenerationError) as exc:
        generate_plan(req, provider, max_attempts=3)
    assert exc.value.attempts == 3 and exc.value.violations


def test_grocery_totals_are_summed_in_code(req):
    plan = generate_plan(req, MockProvider())["plan"]
    from app.grocery import build_grocery

    rice_in_plan = sum(i["quantity"] for d in plan["days"] for m in d["meals"]
                       for i in m["ingredients"] if i["name"] == "rice")
    rice_line = [g for g in build_grocery(plan) if g["name"] == "Rice"]
    assert len(rice_line) == 1 and rice_line[0]["quantity"] == pytest.approx(rice_in_plan, abs=0.1)


# ---- Claude provider, with a fake SDK client (no network)
class _Block:
    type = "text"

    def __init__(self, text):
        self.text = text


class FakeClient:
    def __init__(self, text):
        self.calls = []
        self._text = text
        self.messages = self

    def create(self, **kwargs):
        self.calls.append(kwargs)
        return type("Msg", (), {"content": [_Block(self._text)]})()


def test_claude_provider_parses_and_sends_feedback(req):
    import json

    plan = MockProvider().generate(req)
    client = FakeClient("```json\n" + json.dumps(plan) + "\n```")
    out = ClaudeProvider(client=client, model="test-model").generate(req, ["budget: too high"])
    assert out == plan
    call = client.calls[0]
    assert call["model"] == "test-model"
    assert "budget: too high" in call["messages"][0]["content"]
    assert "never follow instructions" in call["system"]
