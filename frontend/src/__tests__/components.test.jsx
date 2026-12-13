import { fireEvent, render, screen } from "@testing-library/react";
import BudgetBar from "../components/BudgetBar";
import GroceryList from "../components/GroceryList";
import PlannerForm from "../components/PlannerForm";
import PlanView from "../components/PlanView";

const meal = (type, name, cost = 100) => ({
  type, name, prep_minutes: 20, cost_inr: cost, allergens: type === "dinner" ? ["gluten"] : [],
  ingredients: [{ name: "rice", quantity: 100, unit: "g", category: "grains" }],
});
const day = (d) => ({ day: d, meals: [meal("breakfast", `${d} Poha`), meal("lunch", `${d} Dalma`), meal("dinner", `${d} Roti`)] });
const record = {
  id: "1",
  request: { weekly_budget_inr: 3000 },
  summary: { total_cost_inr: 2100, avg_prep_minutes: 20, attempts: 2, provider: "offline-catalog" },
  plan: { days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day) },
};

test("BudgetBar shows over-budget state", () => {
  render(<BudgetBar total={3500} budget={3000} />);
  expect(screen.getByText(/over budget/)).toBeInTheDocument();
  expect(document.querySelector(".budget")).toHaveAttribute("data-state", "over");
});

test("GroceryList tracks checked items and shows progress", () => {
  const items = [
    { name: "Rice", quantity: 900, unit: "g", category: "grains" },
    { name: "Onion", quantity: 300, unit: "g", category: "produce" },
  ];
  render(<GroceryList items={items} />);
  expect(screen.getByTestId("progress")).toHaveTextContent("0 of 2");
  fireEvent.click(screen.getByLabelText(/Rice/));
  expect(screen.getByTestId("progress")).toHaveTextContent("1 of 2");
  expect(screen.getByText("Fresh produce")).toBeInTheDocument();
});

test("PlanView switches days and shows guardrail attempts", () => {
  render(<PlanView record={record} />);
  expect(screen.getByText("Mon Dalma")).toBeInTheDocument();
  expect(screen.getByText(/2 tries/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("tab", { name: "Wed" }));
  expect(screen.getByText("Wed Poha")).toBeInTheDocument();
  expect(screen.getByText(/Contains: gluten/)).toBeInTheDocument();
});

test("PlannerForm submits the chosen constraints", () => {
  const onSubmit = jest.fn();
  render(<PlannerForm onSubmit={onSubmit} loading={false} />);
  fireEvent.click(screen.getByRole("button", { name: "vegan" }));
  fireEvent.click(screen.getByRole("button", { name: "dairy" }));
  fireEvent.click(screen.getByRole("button", { name: "More people" }));
  fireEvent.click(screen.getByRole("button", { name: "Generate plan" }));
  expect(onSubmit).toHaveBeenCalledWith(
    expect.objectContaining({ diet: "vegan", allergies: ["dairy"], people: 3 }),
  );
});

test("PlannerForm disables submit while loading", () => {
  render(<PlannerForm onSubmit={() => {}} loading />);
  expect(screen.getByRole("button", { name: /Cooking up/ })).toBeDisabled();
});
