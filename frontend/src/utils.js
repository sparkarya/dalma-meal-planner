export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const SLOT_ICON = { breakfast: "🌅", lunch: "☀️", dinner: "🌙" };
export const CATEGORY_LABEL = {
  produce: "Fresh produce",
  grains: "Grains & flours",
  pulses: "Pulses & legumes",
  dairy: "Dairy",
  protein: "Protein",
  spices: "Spices",
  pantry: "Pantry",
  other: "Other",
};

export function formatINR(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(
    value ?? 0,
  );
}

export function budgetStatus(total, budget) {
  if (!budget || budget <= 0) return { pct: 0, state: "ok", left: 0 };
  const pct = Math.round((total / budget) * 100);
  const state = pct > 100 ? "over" : pct >= 90 ? "tight" : "ok";
  return { pct, state, left: budget - total };
}

export function groupByCategory(items) {
  const groups = {};
  for (const item of items) (groups[item.category] ||= []).push(item);
  return Object.entries(groups).map(([category, list]) => ({
    category,
    label: CATEGORY_LABEL[category] ?? category,
    items: list,
  }));
}

export function formatQuantity(quantity, unit) {
  if ((unit === "g" && quantity >= 1000) || (unit === "ml" && quantity >= 1000)) {
    return `${(quantity / 1000).toFixed(2).replace(/\.?0+$/, "")} ${unit === "g" ? "kg" : "L"}`;
  }
  return `${Number.isInteger(quantity) ? quantity : quantity.toFixed(1)} ${unit}`;
}

export function groceryToText(items) {
  return groupByCategory(items)
    .map((g) => `${g.label}\n${g.items.map((i) => `  - ${i.name}: ${formatQuantity(i.quantity, i.unit)}`).join("\n")}`)
    .join("\n\n");
}

export function describeError(detail) {
  if (!detail) return { message: "Something went wrong.", violations: [] };
  if (typeof detail === "string") return { message: detail, violations: [] };
  if (Array.isArray(detail)) {
    return { message: "Please check the form values.", violations: detail.map((d) => d.msg ?? String(d)) };
  }
  return { message: detail.message ?? "Something went wrong.", violations: detail.violations ?? [] };
}
