def test_health(client):
    body = client.get("/health").json()
    assert body["status"] == "ok" and body["provider"]


def test_options(client):
    body = client.get("/api/options").json()
    assert "dairy" in body["allergens"] and "vegan" in body["diets"]


def test_create_read_list_delete_roundtrip(client):
    created = client.post("/api/plans", json={"people": 2, "diet": "vegan", "weekly_budget_inr": 4000, "seed": 4})
    assert created.status_code == 201
    record = created.json()
    assert record["summary"]["within_budget"] and len(record["grocery"]) > 5

    assert client.get(f"/api/plans/{record['id']}").json()["id"] == record["id"]
    assert [p["id"] for p in client.get("/api/plans").json()] == [record["id"]]
    assert client.delete(f"/api/plans/{record['id']}").status_code == 204
    assert client.get(f"/api/plans/{record['id']}").status_code == 404
    assert client.delete(f"/api/plans/{record['id']}").status_code == 404


def test_unknown_allergen_is_422(client):
    assert client.post("/api/plans", json={"allergies": ["pollen"]}).status_code == 422


def test_out_of_range_budget_is_422(client):
    assert client.post("/api/plans", json={"weekly_budget_inr": 10}).status_code == 422


def test_infeasible_request_returns_violations(client):
    resp = client.post("/api/plans", json={"people": 12, "weekly_budget_inr": 300})
    assert resp.status_code == 422
    assert resp.json()["detail"]["violations"]


def test_notes_are_sanitised(client):
    resp = client.post("/api/plans", json={"notes": "hello\x00\x07 world", "seed": 1})
    assert resp.status_code == 201
    assert resp.json()["request"]["notes"] == "hello world"


def test_provider_crash_is_502(client):
    from app.main import app, provider_dep

    class Boom:
        name = "boom"

        def generate(self, *a, **k):
            raise RuntimeError("upstream down")

    app.dependency_overrides[provider_dep] = lambda: Boom()
    assert client.post("/api/plans", json={}).status_code == 502
