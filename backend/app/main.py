"""Dalma API: constraint-checked weekly meal plans and grocery lists."""
import logging
import os
import uuid
from datetime import UTC, datetime
from functools import lru_cache

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .llm import NoFeasiblePlan, PlanProvider, get_provider
from .models import ALLERGENS, PlanRecord, PlanRequest
from .service import PlanGenerationError, generate_plan
from .store import PlanStore, get_store

logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO"))
log = logging.getLogger("dalma.api")

app = FastAPI(title="Dalma Meal Planner API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:5173").split(","),
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["Content-Type"],
)


@lru_cache(maxsize=1)
def provider_dep() -> PlanProvider:
    return get_provider()


@lru_cache(maxsize=1)
def store_dep() -> PlanStore:
    return get_store()


@app.get("/health")
def health(provider: PlanProvider = Depends(provider_dep)):
    return {"status": "ok", "provider": provider.name}


@app.get("/api/options")
def options():
    return {"allergens": ALLERGENS, "diets": ["vegan", "vegetarian", "eggetarian", "non-vegetarian"]}


@app.post("/api/plans", response_model=PlanRecord, status_code=201)
def create_plan(
    req: PlanRequest,
    provider: PlanProvider = Depends(provider_dep),
    store: PlanStore = Depends(store_dep),
):
    try:
        result = generate_plan(req, provider)
    except PlanGenerationError as exc:
        raise HTTPException(
            422, detail={"message": str(exc), "violations": exc.violations, "attempts": exc.attempts}
        ) from exc
    except NoFeasiblePlan as exc:
        raise HTTPException(
            422, detail={"message": str(exc), "violations": [str(exc)], "attempts": 1}
        ) from exc
    except Exception as exc:
        log.exception("model provider failed")
        raise HTTPException(
            502, detail={"message": "the plan generator is unavailable, try again", "violations": [], "attempts": 0}
        ) from exc
    record = {
        "id": str(uuid.uuid4()),
        "created_at": datetime.now(UTC).isoformat(timespec="seconds"),
        "request": req.model_dump(mode="json"),
        **result,
    }
    store.put(record)
    return record


@app.get("/api/plans", response_model=list[PlanRecord])
def list_plans(limit: int = 20, store: PlanStore = Depends(store_dep)):
    return store.list(max(1, min(limit, 50)))


@app.get("/api/plans/{plan_id}", response_model=PlanRecord)
def read_plan(plan_id: str, store: PlanStore = Depends(store_dep)):
    record = store.get(plan_id)
    if record is None:
        raise HTTPException(404, detail={"message": "plan not found"})
    return record


@app.delete("/api/plans/{plan_id}", status_code=204)
def delete_plan(plan_id: str, store: PlanStore = Depends(store_dep)):
    if not store.delete(plan_id):
        raise HTTPException(404, detail={"message": "plan not found"})
