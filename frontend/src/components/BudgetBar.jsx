import { budgetStatus, formatINR } from "../utils";

export default function BudgetBar({ total, budget }) {
  const { pct, state, left } = budgetStatus(total, budget);
  return (
    <div className="budget" data-state={state}>
      <div className="budget-head">
        <span>Weekly cost</span>
        <strong>
          {formatINR(total)} <span className="muted">of {formatINR(budget)}</span>
        </strong>
      </div>
      <div className="budget-track" role="progressbar" aria-valuenow={Math.min(pct, 100)} aria-valuemin={0} aria-valuemax={100}>
        <div className="budget-fill" style={{ width: `${Math.min(pct, 100)}%` }} />
      </div>
      <p className="budget-note">
        {state === "over" ? `${formatINR(-left)} over budget` : `${formatINR(left)} left (${pct}% used)`}
      </p>
    </div>
  );
}
