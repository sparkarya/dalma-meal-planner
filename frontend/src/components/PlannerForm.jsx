import { useState } from "react";
import { formatINR } from "../utils";

const DIETS = ["vegan", "vegetarian", "eggetarian", "non-vegetarian"];
const ALLERGENS = ["peanut", "tree nut", "dairy", "egg", "gluten", "soy", "fish", "shellfish", "sesame"];

export default function PlannerForm({ onSubmit, loading }) {
  const [form, setForm] = useState({
    people: 2,
    diet: "vegetarian",
    allergies: [],
    weekly_budget_inr: 3000,
    max_prep_minutes: 45,
    notes: "",
  });
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const toggleAllergy = (a) =>
    set({ allergies: form.allergies.includes(a) ? form.allergies.filter((x) => x !== a) : [...form.allergies, a] });

  return (
    <form
      className="card form"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(form);
      }}
    >
      <h2>Plan my week</h2>

      <div className="field">
        <label htmlFor="people">Household size</label>
        <div className="stepper">
          <button type="button" aria-label="Fewer people" onClick={() => set({ people: Math.max(1, form.people - 1) })}>
            −
          </button>
          <output id="people">{form.people}</output>
          <button type="button" aria-label="More people" onClick={() => set({ people: Math.min(12, form.people + 1) })}>
            +
          </button>
        </div>
      </div>

      <fieldset className="field">
        <legend>Diet</legend>
        <div className="segmented">
          {DIETS.map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={form.diet === d}
              className={form.diet === d ? "seg on" : "seg"}
              onClick={() => set({ diet: d })}
            >
              {d}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="field">
        <legend>Allergies (hard exclusions)</legend>
        <div className="pills">
          {ALLERGENS.map((a) => (
            <button
              key={a}
              type="button"
              aria-pressed={form.allergies.includes(a)}
              className={form.allergies.includes(a) ? "pill on" : "pill"}
              onClick={() => toggleAllergy(a)}
            >
              {a}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="field">
        <label htmlFor="budget">
          Weekly budget <strong>{formatINR(form.weekly_budget_inr)}</strong>
        </label>
        <input id="budget" type="range" min="500" max="15000" step="250" value={form.weekly_budget_inr}
          onChange={(e) => set({ weekly_budget_inr: Number(e.target.value) })} />
      </div>

      <div className="field">
        <label htmlFor="prep">
          Max prep per meal <strong>{form.max_prep_minutes} min</strong>
        </label>
        <input id="prep" type="range" min="15" max="90" step="5" value={form.max_prep_minutes}
          onChange={(e) => set({ max_prep_minutes: Number(e.target.value) })} />
      </div>

      <div className="field">
        <label htmlFor="notes">Preferences (optional)</label>
        <textarea id="notes" maxLength={200} rows={2} placeholder="e.g. less oil, more Odia dishes"
          value={form.notes} onChange={(e) => set({ notes: e.target.value })} />
      </div>

      <button className="primary" type="submit" disabled={loading}>
        {loading ? "Cooking up your week…" : "Generate plan"}
      </button>
    </form>
  );
}
