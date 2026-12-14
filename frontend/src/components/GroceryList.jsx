import { useEffect, useMemo, useState } from "react";
import { formatQuantity, groceryToText, groupByCategory } from "../utils";

const key = (i) => `${i.name}|${i.unit}`;

function storageKey(items) {
  let h = 0;
  for (const ch of items.map(key).join("~")) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return `dalma:ticks:${h}`;
}

function loadTicks(k) {
  try {
    return JSON.parse(localStorage.getItem(k)) || {};
  } catch {
    return {};
  }
}

export default function GroceryList({ items }) {
  const sk = useMemo(() => storageKey(items), [items]);
  const [checked, setChecked] = useState(() => loadTicks(sk));
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(sk, JSON.stringify(checked));
    } catch {
      /* storage unavailable (private mode): ticks just won't persist */
    }
  }, [sk, checked]);

  const remaining = useMemo(() => items.filter((i) => !checked[key(i)]), [items, checked]);
  const inCart = useMemo(() => items.filter((i) => checked[key(i)]), [items, checked]);
  const groups = useMemo(() => groupByCategory(remaining), [remaining]);
  const done = inCart.length;
  const pct = items.length ? Math.round((done / items.length) * 100) : 0;

  const toggle = (item) => setChecked((c) => ({ ...c, [key(item)]: !c[key(item)] }));

  async function copyRemaining() {
    try {
      await navigator.clipboard.writeText(groceryToText(remaining));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function shareWhatsApp() {
    const text = `Grocery list (still to buy)\n\n${groceryToText(remaining)}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  }

  return (
    <section className="card grocery" aria-label="Grocery list">
      <header className="card-head">
        <div>
          <h2>Grocery list</h2>
          <p className="muted" data-testid="progress">
            {done} of {items.length} picked up
          </p>
        </div>
      </header>

      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        style={{ height: 8, borderRadius: 99, background: "rgba(128,128,128,.25)", overflow: "hidden", margin: "4px 0 12px" }}
      >
        <div style={{ width: `${pct}%`, height: "100%", background: "var(--accent2, #10b981)", transition: "width .3s" }} />
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
        <button type="button" className="ghost" onClick={shareWhatsApp} disabled={remaining.length === 0}>
          Share remaining on WhatsApp
        </button>
        <button type="button" className="ghost" onClick={copyRemaining} disabled={remaining.length === 0}>
          {copied ? "Copied ✓" : "Copy remaining"}
        </button>
        <button type="button" className="ghost" onClick={() => setChecked({})} disabled={done === 0}>
          Clear all
        </button>
      </div>

      {remaining.length === 0 && <p className="muted">All done. Everything is in your cart 🎉</p>}

      {groups.map((g) => (
        <div key={g.category} className="group">
          <h3>{g.label}</h3>
          <ul>
            {g.items.map((item) => (
              <li key={key(item)}>
                <label>
                  <input type="checkbox" checked={false} onChange={() => toggle(item)} />
                  <span className="name">{item.name}</span>
                  <span className="qty">{formatQuantity(item.quantity, item.unit)}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {inCart.length > 0 && (
        <div className="group" data-testid="in-cart">
          <h3>In cart ({inCart.length})</h3>
          <ul>
            {inCart.map((item) => (
              <li key={key(item)}>
                <label className="struck">
                  <input type="checkbox" checked onChange={() => toggle(item)} />
                  <span className="name">{item.name}</span>
                  <span className="qty">{formatQuantity(item.quantity, item.unit)}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
