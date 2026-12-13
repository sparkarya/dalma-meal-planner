# Interview walkthrough (read before you put this on your CV)

Be able to explain each of these without opening the code. If you can't, read the file until you can.

1. **The loop**: `backend/app/service.py::generate_plan`. Generate → validate → feed violations back → max 3 attempts.
   Q: *Why not trust the LLM output?* A: schema + safety constraints must hold regardless of model behaviour.
2. **Guardrails**: `guardrails.py`. JSON Schema first (structure), then semantic rules (allergens, diet, prep, budget).
   Q: *How do you avoid false positives?* Whole-word regex plus a safe-phrase list (`coconut milk`, `eggplant`).
3. **Provider abstraction**: `llm.py`. `PlanProvider` protocol, `ClaudeProvider` and `MockProvider`.
   Q: *How do you test LLM code?* Fake SDK client (`tests/test_service.py`) and a deterministic provider.
4. **Prompt-injection stance**: `notes` is length-limited, control chars stripped, and the system prompt declares it
   untrusted; the guardrails still hold even if the model is manipulated.
5. **Persistence**: `store.py`. Table design, why a GSI, why the body is a JSON string, and the hot-partition caveat.
6. **Serverless**: `template.yaml` + `handler.py` (Mangum adapts API Gateway events to ASGI). Cold starts, 60s timeout,
   throttling to cap LLM cost.
7. **Frontend**: pure helpers in `utils.js` (unit-tested), small presentational components, error payloads surfaced
   to the user.
8. **What you'd do next**: auth (Cognito), per-user plans, SSM/Secrets Manager for the key, streaming responses,
   caching identical requests, nutrition data.

## Things to change so it is genuinely yours
- Fill the "Why I built this" section in the README.
- Add 5+ dishes you actually cook to `backend/app/catalog.py` (keep allergen tags accurate; the tests will catch mistakes).
- Deploy it and put the live URL in the README.
