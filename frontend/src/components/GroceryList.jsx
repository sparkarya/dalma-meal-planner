import { useMemo, useState } from "react";
import { formatQuantity, groceryToText, groupByCategory } from "../utils";

export default function GroceryList({ items }) {
  const [checked, setChecked] = useState({});
  const [copied, setCopied] = useState(false);
  const groups = useMemo(() => groupByCategory(items), [items]);
  const key = (i) => `${i.name}|${i.unit}`;
  const done = items.filter((i) => checked[key(i)]).length;

  const toggle = (item) => setChecked((c) => ({ ...c, [key(item)]: !c[key(item)] }));

  async function copy() {
    try {
      await navigator.clipboard.writeText(groceryToText(items));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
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
        <button type="button" className="ghost" onClick={copy}>
          {copied ? "Copied ✓" : "Copy list"}
        </button>
      </header>
      {groups.map((g) => (
        <div key={g.category} className="group">
          <h3>{g.label}</h3>
          <ul>
            {g.items.map((item) => (
              <li key={key(item)}>
                <label className={checked[key(item)] ? "struck" : ""}>
                  <input type="checkbox" checked={!!checked[key(item)]} onChange={() => toggle(item)} />
                  <span className="name">{item.name}</span>
                  <span className="qty">{formatQuantity(item.quantity, item.unit)}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
