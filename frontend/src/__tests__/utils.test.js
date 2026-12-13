import { budgetStatus, describeError, formatINR, formatQuantity, groceryToText, groupByCategory } from "../utils";

describe("budgetStatus", () => {
  test("ok under 90%", () => expect(budgetStatus(1000, 3000)).toMatchObject({ pct: 33, state: "ok", left: 2000 }));
  test("tight from 90%", () => expect(budgetStatus(2850, 3000).state).toBe("tight"));
  test("over above 100%", () => expect(budgetStatus(3200, 3000)).toMatchObject({ state: "over", left: -200 }));
  test("handles zero budget", () => expect(budgetStatus(10, 0).pct).toBe(0));
});

test("formatINR uses Indian grouping", () => {
  expect(formatINR(125000)).toContain("1,25,000");
  expect(formatINR(undefined)).toContain("0");
});

test("formatQuantity converts large g/ml and trims decimals", () => {
  expect(formatQuantity(1500, "g")).toBe("1.5 kg");
  expect(formatQuantity(2000, "ml")).toBe("2 L");
  expect(formatQuantity(250, "g")).toBe("250 g");
  expect(formatQuantity(1.5, "pcs")).toBe("1.5 pcs");
});

const items = [
  { name: "Rice", quantity: 900, unit: "g", category: "grains" },
  { name: "Onion", quantity: 300, unit: "g", category: "produce" },
  { name: "Tomato", quantity: 200, unit: "g", category: "produce" },
];

test("groupByCategory groups and labels", () => {
  const groups = groupByCategory(items);
  expect(groups.map((g) => g.category)).toEqual(["grains", "produce"]);
  expect(groups[1].items).toHaveLength(2);
  expect(groups[1].label).toBe("Fresh produce");
});

test("groceryToText renders a copyable list", () => {
  const text = groceryToText(items);
  expect(text).toContain("Fresh produce");
  expect(text).toContain("- Rice: 900 g");
});

describe("describeError", () => {
  test("API violation payload", () =>
    expect(describeError({ message: "nope", violations: ["a"] })).toEqual({ message: "nope", violations: ["a"] }));
  test("FastAPI validation array", () =>
    expect(describeError([{ msg: "bad budget" }]).violations).toEqual(["bad budget"]));
  test("string and empty", () => {
    expect(describeError("boom").message).toBe("boom");
    expect(describeError(null).message).toMatch(/wrong/);
  });
});
