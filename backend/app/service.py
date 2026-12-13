"""Generate → validate → retry-with-feedback loop."""
import logging

from .grocery import build_grocery
from .guardrails import total_cost, validate_plan
from .llm import InvalidModelOutput, PlanProvider
from .models import PlanRequest

log = logging.getLogger("dalma.service")
MAX_ATTEMPTS = 3


class PlanGenerationError(Exception):
    def __init__(self, violations: list[str], attempts: int):
        super().__init__("could not produce a plan that satisfies all constraints")
        self.violations = violations
        self.attempts = attempts


def generate_plan(req: PlanRequest, provider: PlanProvider, max_attempts: int = MAX_ATTEMPTS) -> dict:
    feedback: list[str] | None = None
    violations: list[str] = []
    for attempt in range(1, max_attempts + 1):
        try:
            plan = provider.generate(req, feedback)
        except InvalidModelOutput as exc:
            violations = [f"format: {exc}"]
        else:
            violations = validate_plan(plan, req)
            if not violations:
                cost = total_cost(plan)
                return {
                    "plan": plan,
                    "grocery": build_grocery(plan),
                    "summary": {
                        "total_cost_inr": cost,
                        "within_budget": cost <= req.weekly_budget_inr,
                        "provider": provider.name,
                        "attempts": attempt,
                        "avg_prep_minutes": round(
                            sum(m["prep_minutes"] for d in plan["days"] for m in d["meals"]) / 21, 1
                        ),
                    },
                }
        log.warning("attempt %d rejected: %s", attempt, violations)
        feedback = violations
    raise PlanGenerationError(violations, max_attempts)
