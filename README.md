# Dalma: constraint-checked weekly meal & grocery planner

Full-stack app that turns household constraints (diet, allergies, budget, prep time) into a 7-day meal plan and a
consolidated grocery list. The LLM is treated as an **untrusted component**: every plan is validated in code and
re-requested with the exact violations if it fails.

> Named after *dalma*, the Odia lentil-and-vegetable staple. The offline catalog leans on Odia and pan-Indian dishes.

## Why I built this
<!-- Write 3-4 sentences in your own words: the problem you wanted to solve, and one thing that surprised you. -->

## Architecture

```
React (Vite)  ──HTTPS──▶  API Gateway (HTTP API, throttled)  ──▶  Lambda (FastAPI + Mangum)
                                                                      │  ├─ Claude API (or offline catalog provider)
                                                                      │  └─ guardrails: JSON Schema + allergen/diet/prep/budget
                                                                      ▼
                                                                  DynamoDB (id PK, GSI by_created)
```

Request flow for `POST /api/plans`: validate request (pydantic) → provider generates plan → guardrails validate →
on failure, violations are sent back to the provider (max 3 attempts) → grocery list is aggregated **in code** →
record persisted → response.

## Key design decisions
| Decision | Why | Trade-off |
|---|---|---|
| Guardrails are plain deterministic code, not another LLM call | Allergen safety must be testable and reproducible | Keyword matching can miss unusual ingredient names; list is extendable, whole-word matching avoids `eggplant`≠`egg` false positives |
| Grocery list aggregated in code | LLM arithmetic is unreliable | Units are not converted between systems (g vs pcs stay separate) |
| Plan stored as a JSON string in DynamoDB | Avoids float/Decimal issues, schema can evolve | Not queryable by inner fields |
| GSI on a constant partition for "recent plans" | Query instead of Scan, sorted by time | A constant key is a hot partition at large scale; fine for this workload, would key by user ID with auth |
| Offline provider with the same interface | Runs, demos and tests without an API key or network | Plans come from a fixed catalog |
| API Gateway throttling | The API is unauthenticated and calls a paid LLM | Real auth (Cognito/JWT) is the next step |

## Run locally

```bash
# API (offline provider, in-memory store; no keys needed)
cd backend && python -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload            # http://localhost:8000/docs

# UI
cd frontend && npm install && npm run dev  # http://localhost:5173
```

Use Claude instead of the offline catalog: `export ANTHROPIC_API_KEY=...` (optional `ANTHROPIC_MODEL`).
Force a provider with `LLM_PROVIDER=mock|claude`.

With DynamoDB Local: `docker compose up -d dynamodb && TABLE_NAME=dalma-plans DYNAMODB_ENDPOINT=http://localhost:8001 AWS_DEFAULT_REGION=ap-south-1 AWS_ACCESS_KEY_ID=x AWS_SECRET_ACCESS_KEY=x python backend/scripts/init_local_table.py`, then start the API with the same env vars.

## Tests
```bash
cd backend && pytest --cov=app        # 65 tests: guardrails, providers, retry loop, API, DynamoDB (moto)
cd frontend && npm test               # Jest + Testing Library
```
CI (`.github/workflows/ci.yml`) runs lint, both suites (backend coverage gate 90%), the frontend build and a Docker build.

## Deploy to AWS (SAM)
```bash
sam build --use-container
sam deploy --guided --parameter-overrides AllowedOrigin=https://your-frontend-domain
# then build the UI with:  VITE_API_URL=<ApiUrl output> npm run build   (host dist/ on S3+CloudFront, Netlify, Vercel…)
```
Prefer Secrets Manager/SSM over the `AnthropicApiKey` parameter for anything beyond a demo.

## API
`GET /health` · `GET /api/options` · `POST /api/plans` · `GET /api/plans` · `GET /api/plans/{id}` · `DELETE /api/plans/{id}`
Interactive docs at `/docs`. Infeasible requests return `422` with a `violations` list.

## Known limitations
- No authentication or per-user data (plans are global to the deployment).
- Allergen detection is keyword-based; it is a safety net, not medical advice.
- Prices are rough INR estimates, not live market data.
