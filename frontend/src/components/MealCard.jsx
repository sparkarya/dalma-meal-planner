import { SLOT_ICON, formatINR } from "../utils";

export default function MealCard({ meal }) {
  return (
    <article className="meal" data-slot={meal.type}>
      <header>
        <span className="slot">
          {SLOT_ICON[meal.type]} {meal.type}
        </span>
        <span className="chips">
          <span className="chip">⏱ {meal.prep_minutes} min</span>
          <span className="chip">{formatINR(meal.cost_inr)}</span>
        </span>
      </header>
      <h3>{meal.name}</h3>
      <p className="ingredients">{meal.ingredients.map((i) => i.name).join(" · ")}</p>
      {meal.allergens.length > 0 && (
        <p className="allergens" aria-label="Contains">
          Contains: {meal.allergens.join(", ")}
        </p>
      )}
    </article>
  );
}
