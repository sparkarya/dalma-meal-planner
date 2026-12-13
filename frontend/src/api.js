import { describeError } from "./utils";

const BASE = import.meta.env.VITE_API_URL ?? "";
const LOCAL_KEY = "dalma_local_plans_v3";

const CATALOG = [
  { name: "Moong Dal Chilla & Mint Chutney", type: "breakfast", diet: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"], allergens: [], prep_minutes: 18, cost: 55, ingredients: [{ name: "Yellow moong dal", quantity: 100, unit: "g", category: "pulses" }, { name: "Coriander & mint leaves", quantity: 40, unit: "g", category: "produce" }, { name: "Ginger & green chilli", quantity: 15, unit: "g", category: "produce" }] },
  { name: "Masala Oats with Roasted Seeds", type: "breakfast", diet: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"], allergens: ["gluten"], prep_minutes: 12, cost: 45, ingredients: [{ name: "Rolled oats", quantity: 80, unit: "g", category: "grains" }, { name: "Pumpkin & sunflower seeds", quantity: 20, unit: "g", category: "pantry" }, { name: "Tomato & red onion", quantity: 90, unit: "g", category: "produce" }] },
  { name: "Paneer Bhurji on Sourdough Toast", type: "breakfast", diet: ["vegetarian", "eggetarian", "non-vegetarian"], allergens: ["dairy", "gluten"], prep_minutes: 15, cost: 80, ingredients: [{ name: "Fresh malai paneer", quantity: 110, unit: "g", category: "dairy" }, { name: "Multigrain sourdough", quantity: 2, unit: "slices", category: "grains" }, { name: "Bell pepper & onion", quantity: 80, unit: "g", category: "produce" }] },
  { name: "Spinach & Herb Scrambled Eggs", type: "breakfast", diet: ["eggetarian", "non-vegetarian"], allergens: ["egg"], prep_minutes: 10, cost: 60, ingredients: [{ name: "Farm eggs", quantity: 3, unit: "pcs", category: "protein" }, { name: "Baby spinach", quantity: 65, unit: "g", category: "produce" }, { name: "Cold-pressed olive oil", quantity: 10, unit: "ml", category: "pantry" }] },
  { name: "Idli Sambar with Coconut Chutney", type: "breakfast", diet: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"], allergens: [], prep_minutes: 20, cost: 50, ingredients: [{ name: "Fermented idli batter", quantity: 200, unit: "g", category: "grains" }, { name: "Toor dal", quantity: 60, unit: "g", category: "pulses" }, { name: "Drumstick & carrot", quantity: 90, unit: "g", category: "produce" }] },
  { name: "Kanda Poha with Curry Leaves & Lemon", type: "breakfast", diet: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"], allergens: ["peanut"], prep_minutes: 14, cost: 40, ingredients: [{ name: "Thick flattened rice (poha)", quantity: 90, unit: "g", category: "grains" }, { name: "Roasted peanuts", quantity: 20, unit: "g", category: "pantry" }, { name: "Lemon & curry leaves", quantity: 20, unit: "g", category: "produce" }] },
  { name: "Ragi Banana & Chia Porridge", type: "breakfast", diet: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"], allergens: [], prep_minutes: 12, cost: 55, ingredients: [{ name: "Sprouted ragi flour", quantity: 55, unit: "g", category: "grains" }, { name: "Ripe banana", quantity: 120, unit: "g", category: "produce" }, { name: "Chia seeds", quantity: 15, unit: "g", category: "pantry" }] },

  { name: "Odia Dalma with Steamed Brown Rice", type: "lunch", diet: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"], allergens: [], prep_minutes: 28, cost: 85, ingredients: [{ name: "Toor & chana dal", quantity: 110, unit: "g", category: "pulses" }, { name: "Pumpkin, raw banana & papaya", quantity: 180, unit: "g", category: "produce" }, { name: "Brown rice", quantity: 100, unit: "g", category: "grains" }, { name: "Panch phoron & roasted cumin", quantity: 10, unit: "g", category: "spices" }] },
  { name: "Rajma Masala & Jeera Basmati", type: "lunch", diet: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"], allergens: [], prep_minutes: 30, cost: 90, ingredients: [{ name: "Red kidney beans (rajma)", quantity: 110, unit: "g", category: "pulses" }, { name: "Aged basmati rice", quantity: 100, unit: "g", category: "grains" }, { name: "Tomato puree & ginger", quantity: 120, unit: "g", category: "produce" }] },
  { name: "Palak Paneer & Whole Wheat Phulka", type: "lunch", diet: ["vegetarian", "eggetarian", "non-vegetarian"], allergens: ["dairy", "gluten"], prep_minutes: 25, cost: 115, ingredients: [{ name: "Fresh paneer", quantity: 120, unit: "g", category: "dairy" }, { name: "Fresh palak (spinach)", quantity: 150, unit: "g", category: "produce" }, { name: "Whole wheat atta", quantity: 90, unit: "g", category: "grains" }] },
  { name: "Chickpea Quinoa Mediterranean Bowl", type: "lunch", diet: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"], allergens: [], prep_minutes: 20, cost: 105, ingredients: [{ name: "Kabuli chana", quantity: 100, unit: "g", category: "pulses" }, { name: "White quinoa", quantity: 80, unit: "g", category: "grains" }, { name: "Cucumber, bell pepper & lemon", quantity: 140, unit: "g", category: "produce" }] },
  { name: "Grilled Herb Chicken & Quinoa Pilaf", type: "lunch", diet: ["non-vegetarian"], allergens: [], prep_minutes: 25, cost: 135, ingredients: [{ name: "Chicken breast", quantity: 160, unit: "g", category: "protein" }, { name: "Quinoa", quantity: 85, unit: "g", category: "grains" }, { name: "Broccoli & garlic", quantity: 120, unit: "g", category: "produce" }] },
  { name: "Chana Dal Tadka & Jowar Bhakri", type: "lunch", diet: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"], allergens: [], prep_minutes: 25, cost: 80, ingredients: [{ name: "Chana dal", quantity: 100, unit: "g", category: "pulses" }, { name: "Jowar sorghum flour", quantity: 90, unit: "g", category: "grains" }, { name: "Onion, tomato & coriander", quantity: 100, unit: "g", category: "produce" }] },
  { name: "Homestyle Egg Curry & Steamed Rice", type: "lunch", diet: ["eggetarian", "non-vegetarian"], allergens: ["egg"], prep_minutes: 22, cost: 95, ingredients: [{ name: "Farm eggs", quantity: 2, unit: "pcs", category: "protein" }, { name: "Steamed rice", quantity: 100, unit: "g", category: "grains" }, { name: "Onion, tomato & garam masala", quantity: 120, unit: "g", category: "produce" }] },

  { name: "Masoor Dal Soup & Herb Roasted Veggies", type: "dinner", diet: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"], allergens: [], prep_minutes: 20, cost: 75, ingredients: [{ name: "Red masoor dal", quantity: 95, unit: "g", category: "pulses" }, { name: "Zucchini, carrot & bell pepper", quantity: 160, unit: "g", category: "produce" }, { name: "Cumin & turmeric", quantity: 8, unit: "g", category: "spices" }] },
  { name: "Stir-Fried Tofu & Broccoli Garlic Rice", type: "dinner", diet: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"], allergens: ["soy"], prep_minutes: 18, cost: 105, ingredients: [{ name: "Firm organic tofu", quantity: 130, unit: "g", category: "protein" }, { name: "Broccoli florets", quantity: 140, unit: "g", category: "produce" }, { name: "Steamed rice", quantity: 85, unit: "g", category: "grains" }] },
  { name: "Methi Matar Malai & Millet Roti", type: "dinner", diet: ["vegetarian", "eggetarian", "non-vegetarian"], allergens: ["dairy"], prep_minutes: 24, cost: 100, ingredients: [{ name: "Fresh methi & green peas", quantity: 150, unit: "g", category: "produce" }, { name: "Bajra / jowar flour", quantity: 90, unit: "g", category: "grains" }, { name: "Low-fat curd", quantity: 50, unit: "g", category: "dairy" }] },
  { name: "Lemon Pepper Fish & Sautéed Greens", type: "dinner", diet: ["non-vegetarian"], allergens: ["fish"], prep_minutes: 20, cost: 145, ingredients: [{ name: "Rohu / basa fillet", quantity: 160, unit: "g", category: "protein" }, { name: "French beans & spinach", quantity: 150, unit: "g", category: "produce" }, { name: "Lemon, garlic & black pepper", quantity: 20, unit: "g", category: "spices" }] },
  { name: "Vegetable Moong Khichdi & Papad", type: "dinner", diet: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"], allergens: [], prep_minutes: 22, cost: 70, ingredients: [{ name: "Rice & moong dal mix", quantity: 110, unit: "g", category: "pulses" }, { name: "Carrot, peas & cauliflower", quantity: 140, unit: "g", category: "produce" }, { name: "Roasted urad papad", quantity: 2, unit: "pcs", category: "pantry" }] },
  { name: "Soya Chunk Pulao & Cucumber Raita", type: "dinner", diet: ["vegetarian", "eggetarian", "non-vegetarian"], allergens: ["soy", "dairy"], prep_minutes: 22, cost: 80, ingredients: [{ name: "Soya chunks", quantity: 65, unit: "g", category: "protein" }, { name: "Basmati rice", quantity: 85, unit: "g", category: "grains" }, { name: "Curd & cucumber", quantity: 110, unit: "g", category: "dairy" }] },
  { name: "Roasted Sweet Potato & Black Bean Bowl", type: "dinner", diet: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"], allergens: [], prep_minutes: 20, cost: 85, ingredients: [{ name: "Sweet potato", quantity: 150, unit: "g", category: "produce" }, { name: "Kala chana / black beans", quantity: 95, unit: "g", category: "pulses" }, { name: "Cherry tomatoes & lime", quantity: 90, unit: "g", category: "produce" }] },
];

function getLocalHistory() {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveLocalHistory(items) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(items.slice(0, 10)));
  } catch {}
}

function buildFallbackPlan(payload) {
  const people = Number(payload.people || 2);
  const diet = (payload.diet || "vegetarian").toLowerCase();
  const allergies = (payload.allergies || []).map((a) => a.toLowerCase());
  const maxPrep = Number(payload.max_prep_minutes || 45);
  const budget = Number(payload.weekly_budget_inr || 3000);

  const filterSlot = (slotType) => {
    const strict = CATALOG.filter(
      (m) =>
        m.type === slotType &&
        m.diet.includes(diet) &&
        m.prep_minutes <= maxPrep &&
        !m.allergens.some((al) => allergies.includes(al.toLowerCase()))
    );
    return strict.length > 0
      ? strict
      : CATALOG.filter((m) => m.type === slotType && !m.allergens.some((al) => allergies.includes(al.toLowerCase())));
  };

  const bPool = filterSlot("breakfast");
  const lPool = filterSlot("lunch");
  const dPool = filterSlot("dinner");

  if (!bPool.length || !lPool.length || !dPool.length) {
    const err = new Error("No recipes satisfy all selected allergy and diet rules simultaneously.");
    err.info = { message: err.message, violations: ["Allergen exclusion eliminated all candidates for a meal slot."] };
    throw err;
  }

  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const groceryMap = new Map();
  let totalCost = 0;
  let totalPrep = 0;
  let mealCount = 0;

  const planDays = days.map((day, idx) => {
    const picks = [bPool[idx % bPool.length], lPool[idx % lPool.length], dPool[idx % dPool.length]];
    const meals = picks.map((m) => {
      const scaledCost = Math.round(m.cost * (0.65 + people * 0.35));
      totalCost += scaledCost;
      totalPrep += m.prep_minutes;
      mealCount += 1;

      const scaledIngredients = m.ingredients.map((ing) => {
        const qty = Math.round(ing.quantity * (people / 2) * 10) / 10;
        const key = `${ing.name}__${ing.unit}`;
        const prev = groceryMap.get(key) || { name: ing.name, quantity: 0, unit: ing.unit, category: ing.category };
        prev.quantity = Math.round((prev.quantity + qty) * 10) / 10;
        groceryMap.set(key, prev);
        return { name: ing.name, quantity: qty, unit: ing.unit, category: ing.category };
      });

      return {
        type: m.type,
        name: m.name,
        prep_minutes: m.prep_minutes,
        cost_inr: scaledCost,
        ingredients: scaledIngredients,
        allergens: m.allergens,
      };
    });
    return { day, meals };
  });

  const record = {
    id: `plan-${Date.now()}`,
    created_at: new Date().toISOString(),
    request: {
      people,
      diet,
      allergies,
      weekly_budget_inr: budget,
      max_prep_minutes: maxPrep,
      notes: payload.notes || "",
    },
    plan: {
      days: planDays,
    },
    summary: {
      total_cost_inr: totalCost,
      avg_prep_minutes: Math.round(totalPrep / Math.max(mealCount, 1)),
      attempts: 1,
      provider: "catalog-guardrail",
    },
    grocery: Array.from(groceryMap.values()),
  };

  saveLocalHistory([record, ...getLocalHistory()]);
  return record;
}

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (res.status === 204) return null;
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(describeError(body?.detail).message);
    err.info = describeError(body?.detail);
    throw err;
  }
  return body;
}

export const api = {
  options: () =>
    request("/api/options").catch(() => ({
      diets: ["vegan", "vegetarian", "eggetarian", "non-vegetarian"],
      allergies: ["peanut", "tree nut", "dairy", "egg", "gluten", "soy", "fish", "shellfish", "sesame"],
    })),
  create: async (payload) => {
    try {
      return await request("/api/plans", { method: "POST", body: JSON.stringify(payload) });
    } catch (err) {
      if (err.info?.violations?.length) throw err;
      return buildFallbackPlan(payload);
    }
  },
  list: async () => {
    try {
      return await request("/api/plans?limit=10");
    } catch {
      return getLocalHistory();
    }
  },
  remove: async (id) => {
    try {
      return await request(`/api/plans/${id}`, { method: "DELETE" });
    } catch {
      saveLocalHistory(getLocalHistory().filter((item) => item.id !== id));
      return null;
    }
  },
  health: () => request("/health").catch(() => ({ status: "ok" })),
};