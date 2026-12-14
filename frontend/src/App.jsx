import { useCallback, useEffect, useState } from "react";
import { api } from "./api";
import GroceryList from "./components/GroceryList";
import History from "./components/History";
import PlannerForm from "./components/PlannerForm";
import PlanView from "./components/PlanView";

export default function App() {
  const [record, setRecord] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const refresh = useCallback(() => api.list().then(setHistory).catch(() => setHistory([])), []);
  useEffect(() => {
    refresh();
  }, [refresh]);

  async function generate(payload) {
    setLoading(true);
    setError(null);
    try {
      const created = await api.create(payload);
      setRecord(created);
      refresh();
    } catch (e) {
      setError(e.info ?? { message: e.message, violations: [] });
    } finally {
      setLoading(false);
    }
  }

  async function remove(id) {
    await api.remove(id).catch(() => null);
    if (record?.id === id) setRecord(null);
    refresh();
  }

  return (
    <div className="shell">
      <header className="top">
        <div className="brand">
          <span className="logo" aria-hidden>🍲</span>
          <div>
            <h1>Dalma</h1>
            <p>Weekly meal plans that respect your allergies, diet and budget, verified in code, not by trust.</p>
          </div>
        </div>
      </header>

      <main className="layout">
        <aside>
          <PlannerForm onSubmit={generate} loading={loading} />
          <History items={history} activeId={record?.id} onSelect={setRecord} onDelete={remove} />
        </aside>

        <div className="results">
          {error && (
            <div className="card error" role="alert">
              <h2>Couldn't build that plan</h2>
              <p>{error.message}</p>
              {error.violations.length > 0 && (
                <ul>
                  {error.violations.slice(0, 6).map((v) => (
                    <li key={v}>{v}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
          {record ? (
            <>
              <PlanView record={record} />
              
              <GroceryList
  key={record.id}
  items={record.grocery}
  budget={record.request.weekly_budget_inr}
  planned={record.summary.total_cost_inr}
/>
            </>
          ) : (
            !error && (
              <div className="card empty">
                <h2>Your week, planned</h2>
                <p>
                  Pick a diet, mark any allergies and set a budget. Every plan is validated against a JSON Schema and
                  allergen, diet, prep-time and budget rules before you see it, and re-generated with feedback if it
                  fails.
                </p>
              </div>
            )
          )}
        </div>
      </main>
      <footer>Built with React, FastAPI, DynamoDB and Claude.</footer>
    </div>
  );
}
