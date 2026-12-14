import { useEffect, useMemo, useState } from "react";
import { formatQuantity, groceryToText, groupByCategory } from "../utils";

const key = (i) => `${i.name}|${i.unit}`;

function storageKey(items) {
  let h = 0;
  for (const ch of items.map(key).join("~")) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return `dalma:cart:${h}`;
}

function loadCart(k) {
  try {
    const data = JSON.parse(localStorage.getItem(k));
    return { checked: data?.checked ?? {}, prices: data?.prices ?? {} };
  } catch {
    return { checked: {}, prices: {} };
  }
}

const inr = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

export default function GroceryList({ items, budget, planned }) {
  const sk = useMemo(() => storageKey(items), [items]);
  const [cart, setCart] = useState(() => loadCart(sk));
  const { checked, prices } = cart;
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(sk, JSON.stringify(cart));
    } catch {
      /* storage unavailable (private mode): ticks just won't persist */
    }
  }, [sk, cart]);

  const remaining = useMemo(() => items.filter((i) => !checked[key(i)]), [items, checked]);
  const inCart = useMemo(() => items.filter((i) => checked[key(i)]), [items, checked]);
  const groups = useMemo(() => groupByCategory(remaining), [remaining]);
  const done = inCart.length;
  const pct = items.length ? Math.round((done / items.length) * 100) : 0;

  const toggle = (item) =>
    setCart((c) => ({ ...c, checked: { ...c.checked, [key(item)]: !c.checked[key(item)] } }));
  const setPrice = (item, value) =>
    setCart((c) => ({ ...c, prices: { ...c.prices, [key(item)]: value } }));

  const priceOf = (item) => {
    const n = parseFloat(prices[key(item)]);
    return Number.isFinite(n) && n >= 0 ? n : null;
  };
  const priced = inCart.filter((i) => priceOf(i) !== null);
  const spent = priced.reduce((sum, i) => sum + priceOf(i), 0);
  const budgetLeft = budget ? budget - spent : null;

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
        <button type="button" className="ghost" onClick={() => setCart({ checked: {}, prices: {} })} disabled={done === 0}>
          Clear all
        </button>
      </div>

      {done > 0 && (
        <div
          data-testid="spend"
          style={{ border: "1px solid rgba(128,128,128,.3)", borderRadius: 12, padding: 12, margin: "8px 0 12px", display: "grid", gap: 4 }}
        >
          <div>
            Spent so far: <strong>{inr(spent)}</strong>{" "}
            <span className="muted">({priced.length} of {done} items priced)</span>
          </div>
          {planned != null && (
            <div className="muted">Planned meal cost: {inr(planned)}</div>
          )}
          {budgetLeft != null && (
            <div style={{ color: budgetLeft < 0 ? "#dc2626" : "inherit" }}>
              {budgetLeft < 0 ? `Over budget by ${inr(-budgetLeft)}` : `Budget left: ${inr(budgetLeft)}`}
              <span className="muted"> (weekly budget {inr(budget)})</span>
            </div>
          )}
          {priced.length < done && <div className="muted">Enter what you paid next to each item in your cart.</div>}
        </div>
      )}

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
              <li key={key(item)} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <label className="struck" style={{ flex: 1 }}>
                  <input type="checkbox" checked onChange={() => toggle(item)} />
                  <span className="name">{item.name}</span>
                  <span className="qty">{formatQuantity(item.quantity, item.unit)}</span>
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  placeholder="₹ paid"
                  aria-label={`Price paid for ${item.name}`}
                  value={prices[key(item)] ?? ""}
                  onChange={(e) => setPrice(item, e.target.value)}
                  style={{ width: 84, padding: "6px 8px", borderRadius: 8, border: "1px solid rgba(128,128,128,.4)", background: "transparent", color: "inherit", font: "inherit" }}
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
