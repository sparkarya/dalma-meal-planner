const PRESETS = [
  {
    label: "High-Protein Veg · ₹3,000",
    payload: { people: 2, diet: "vegetarian", allergies: [], weekly_budget_inr: 3000, max_prep_minutes: 30, notes: "High protein Indian meals" },
  },
  {
    label: "Nut & Dairy-Free Vegan · ₹2,500",
    payload: { people: 2, diet: "vegan", allergies: ["dairy", "peanut", "tree nut"], weekly_budget_inr: 2500, max_prep_minutes: 25, notes: "Zero dairy or nuts" },
  },
  {
    label: "20-Min Weekday Quick Prep · ₹3,500",
    payload: { people: 2, diet: "eggetarian", allergies: ["fish"], weekly_budget_inr: 3500, max_prep_minutes: 20, notes: "Fast weeknight dinners" },
  },
];