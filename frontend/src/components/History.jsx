import { formatINR } from "../utils";

export default function History({ items, activeId, onSelect, onDelete }) {
  if (!items.length) return null;
  return (
    <section className="card history" aria-label="Saved plans">
      <h2>Saved plans</h2>
      <ul>
        {items.map((r) => (
          <li key={r.id} className={r.id === activeId ? "active" : ""}>
            <button type="button" className="row" onClick={() => onSelect(r)}>
              <span>
                {r.request.diet} · {r.request.people}p
              </span>
              <span className="muted">
                {formatINR(r.summary.total_cost_inr)} · {new Date(r.created_at).toLocaleDateString("en-IN")}
              </span>
            </button>
            <button type="button" className="icon" aria-label="Delete plan" onClick={() => onDelete(r.id)}>
              ✕
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
