
from app.llm import MockProvider
from app.models import PlanRequest
from app.service import generate_plan
from app.store import MemoryStore


def make_record(i):
    req = PlanRequest(seed=i)
    return {"id": f"id-{i}", "created_at": f"2026-01-0{i}T00:00:00+00:00",
            "request": req.model_dump(mode="json"), **generate_plan(req, MockProvider())}


def test_dynamo_roundtrip_and_ordering(dynamo_table):
    for i in (1, 2, 3):
        dynamo_table.put(make_record(i))
    assert dynamo_table.get("id-2")["id"] == "id-2"
    assert [r["id"] for r in dynamo_table.list(limit=2)] == ["id-3", "id-2"]
    assert dynamo_table.delete("id-2") is True
    assert dynamo_table.delete("id-2") is False
    assert dynamo_table.get("id-2") is None


def test_dynamo_preserves_floats(dynamo_table):
    record = make_record(1)
    dynamo_table.put(record)
    assert dynamo_table.get("id-1")["summary"]["avg_prep_minutes"] == record["summary"]["avg_prep_minutes"]


def test_memory_store_ordering():
    store = MemoryStore()
    for i in (1, 2, 3):
        store.put(make_record(i))
    assert [r["id"] for r in store.list()] == ["id-3", "id-2", "id-1"]
