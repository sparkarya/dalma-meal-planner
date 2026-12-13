"""Offline meal catalog (Odia and pan-Indian dishes) used by the mock provider.

Quantities and costs are per person; the provider scales them by household size.
Diet order: vegan < vegetarian < eggetarian < non-vegetarian.
"""
from dataclasses import dataclass

DIET_RANK = {"vegan": 0, "vegetarian": 1, "eggetarian": 2, "non-vegetarian": 3}


@dataclass(frozen=True)
class Dish:
    name: str
    slot: str
    diet: str
    prep: int
    cost_pp: int
    allergens: tuple[str, ...]
    ingredients: tuple[tuple[str, float, str, str], ...]  # name, qty per person, unit, category


def _d(name, slot, diet, prep, cost, allergens, *ingredients):
    return Dish(name, slot, diet, prep, cost, tuple(allergens), tuple(ingredients))


CATALOG: list[Dish] = [
    # ---- breakfast ----
    _d("Pakhala Bhata with Badi Chura", "breakfast", "vegan", 15, 30, [],
       ("rice", 80, "g", "grains"), ("badi (lentil nuggets)", 20, "g", "pulses"), ("onion", 30, "g", "produce"),
       ("green chilli", 5, "g", "produce"), ("mustard oil", 5, "ml", "pantry")),
    _d("Vegetable Poha", "breakfast", "vegan", 20, 28, ["peanut"],
       ("poha (flattened rice)", 60, "g", "grains"), ("onion", 30, "g", "produce"), ("groundnuts", 10, "g", "pulses"),
       ("curry leaves", 2, "g", "produce"), ("turmeric", 1, "g", "spices"), ("oil", 5, "ml", "pantry")),
    _d("Moong Dal Chilla", "breakfast", "vegan", 20, 25, [],
       ("moong dal", 60, "g", "pulses"), ("onion", 30, "g", "produce"), ("green chilli", 3, "g", "produce"),
       ("coriander leaves", 5, "g", "produce"), ("oil", 5, "ml", "pantry")),
    _d("Idli with Sambar", "breakfast", "vegan", 25, 35, [],
       ("idli batter", 100, "g", "grains"), ("toor dal", 20, "g", "pulses"), ("mixed vegetables", 60, "g", "produce"),
       ("sambar powder", 3, "g", "spices")),
    _d("Besan Cheela", "breakfast", "vegan", 20, 24, [],
       ("besan (gram flour)", 50, "g", "pulses"), ("tomato", 40, "g", "produce"), ("onion", 30, "g", "produce"),
       ("oil", 5, "ml", "pantry")),
    _d("Oats Vegetable Upma", "breakfast", "vegan", 15, 30, ["gluten"],
       ("rolled oats", 50, "g", "grains"), ("mixed vegetables", 60, "g", "produce"),
       ("mustard seeds", 1, "g", "spices"), ("oil", 5, "ml", "pantry")),
    _d("Chuda Ghasa", "breakfast", "vegetarian", 10, 35, ["dairy"],
       ("poha (flattened rice)", 60, "g", "grains"), ("curd", 80, "g", "dairy"), ("banana", 1, "pcs", "produce"),
       ("jaggery", 15, "g", "pantry")),
    _d("Paneer Paratha", "breakfast", "vegetarian", 30, 55, ["dairy", "gluten"],
       ("whole wheat flour", 70, "g", "grains"), ("paneer", 40, "g", "dairy"), ("onion", 20, "g", "produce"),
       ("butter", 5, "g", "dairy")),
    _d("Masala Omelette with Toast", "breakfast", "eggetarian", 15, 45, ["egg", "gluten"],
       ("eggs", 2, "pcs", "protein"), ("bread slices", 2, "pcs", "grains"), ("onion", 20, "g", "produce"),
       ("tomato", 20, "g", "produce"), ("oil", 5, "ml", "pantry")),
    # ---- lunch ----
    _d("Dalma with Rice", "lunch", "vegan", 40, 45, [],
       ("rice", 90, "g", "grains"), ("toor dal", 40, "g", "pulses"), ("raw banana", 40, "g", "produce"),
       ("pumpkin", 40, "g", "produce"), ("oil", 5, "ml", "pantry"), ("cumin", 1, "g", "spices")),
    _d("Rajma Chawal", "lunch", "vegan", 45, 50, [],
       ("rajma (kidney beans)", 50, "g", "pulses"), ("rice", 90, "g", "grains"), ("onion", 40, "g", "produce"),
       ("tomato", 50, "g", "produce"), ("garam masala", 3, "g", "spices")),
    _d("Chana Masala with Roti", "lunch", "vegan", 35, 45, ["gluten"],
       ("chickpeas", 60, "g", "pulses"), ("whole wheat flour", 60, "g", "grains"), ("onion", 40, "g", "produce"),
       ("tomato", 50, "g", "produce"), ("garam masala", 3, "g", "spices")),
    _d("Vegetable Khechedi", "lunch", "vegan", 30, 38, [],
       ("rice", 60, "g", "grains"), ("moong dal", 40, "g", "pulses"), ("mixed vegetables", 80, "g", "produce"),
       ("turmeric", 1, "g", "spices"), ("oil", 5, "ml", "pantry")),
    _d("Lemon Rice", "lunch", "vegan", 20, 32, ["peanut"],
       ("rice", 90, "g", "grains"), ("groundnuts", 10, "g", "pulses"), ("lemon", 0.5, "pcs", "produce"),
       ("curry leaves", 2, "g", "produce"), ("mustard seeds", 1, "g", "spices"), ("oil", 5, "ml", "pantry")),
    _d("Aloo Gobi with Roti", "lunch", "vegan", 35, 40, ["gluten"],
       ("potato", 80, "g", "produce"), ("cauliflower", 80, "g", "produce"),
       ("whole wheat flour", 60, "g", "grains"), ("turmeric", 1, "g", "spices"), ("oil", 8, "ml", "pantry")),
    _d("Palak Paneer with Rice", "lunch", "vegetarian", 35, 65, ["dairy"],
       ("spinach", 100, "g", "produce"), ("paneer", 60, "g", "dairy"), ("rice", 90, "g", "grains"),
       ("onion", 30, "g", "produce")),
    _d("Egg Curry with Rice", "lunch", "eggetarian", 35, 60, ["egg"],
       ("eggs", 2, "pcs", "protein"), ("rice", 90, "g", "grains"), ("onion", 40, "g", "produce"),
       ("tomato", 50, "g", "produce"), ("garam masala", 3, "g", "spices")),
    _d("Chicken Curry with Rice", "lunch", "non-vegetarian", 45, 90, [],
       ("chicken", 120, "g", "protein"), ("rice", 90, "g", "grains"), ("onion", 40, "g", "produce"),
       ("tomato", 50, "g", "produce"), ("garam masala", 4, "g", "spices")),
    _d("Machha Besara with Rice", "lunch", "non-vegetarian", 40, 95, ["fish"],
       ("rohu fish", 120, "g", "protein"), ("rice", 90, "g", "grains"), ("mustard seeds", 3, "g", "spices"),
       ("onion", 30, "g", "produce")),
    # ---- dinner ----
    _d("Mixed Dal with Roti", "dinner", "vegan", 30, 40, ["gluten"],
       ("toor dal", 50, "g", "pulses"), ("whole wheat flour", 60, "g", "grains"), ("onion", 30, "g", "produce"),
       ("tomato", 30, "g", "produce")),
    _d("Santula with Rice", "dinner", "vegan", 30, 38, [],
       ("rice", 80, "g", "grains"), ("mixed vegetables", 150, "g", "produce"), ("garlic", 5, "g", "produce"),
       ("oil", 5, "ml", "pantry")),
    _d("Tofu Stir-fry with Rice", "dinner", "vegan", 25, 55, ["soy"],
       ("tofu", 100, "g", "protein"), ("bell pepper", 60, "g", "produce"), ("rice", 80, "g", "grains"),
       ("soy sauce", 10, "ml", "pantry")),
    _d("Vegetable Pulao", "dinner", "vegan", 30, 40, [],
       ("rice", 90, "g", "grains"), ("mixed vegetables", 100, "g", "produce"),
       ("whole spices", 3, "g", "spices"), ("oil", 8, "ml", "pantry")),
    _d("Ghuguni", "dinner", "vegan", 35, 35, [],
       ("dried yellow peas", 70, "g", "pulses"), ("onion", 40, "g", "produce"), ("potato", 50, "g", "produce"),
       ("garam masala", 3, "g", "spices")),
    _d("Masoor Dal with Rice", "dinner", "vegan", 30, 38, [],
       ("masoor dal", 50, "g", "pulses"), ("rice", 80, "g", "grains"), ("onion", 30, "g", "produce"),
       ("tomato", 30, "g", "produce")),
    _d("Paneer Bhurji with Roti", "dinner", "vegetarian", 25, 62, ["dairy", "gluten"],
       ("paneer", 80, "g", "dairy"), ("whole wheat flour", 60, "g", "grains"), ("onion", 40, "g", "produce"),
       ("tomato", 40, "g", "produce")),
    _d("Egg Bhurji with Roti", "dinner", "eggetarian", 20, 48, ["egg", "gluten"],
       ("eggs", 2, "pcs", "protein"), ("whole wheat flour", 60, "g", "grains"), ("onion", 40, "g", "produce"),
       ("green chilli", 3, "g", "produce")),
    _d("Chicken Stir-fry with Rice", "dinner", "non-vegetarian", 35, 85, [],
       ("chicken", 120, "g", "protein"), ("bell pepper", 60, "g", "produce"), ("rice", 80, "g", "grains"),
       ("garlic", 5, "g", "produce")),
    _d("Prawn Masala with Rice", "dinner", "non-vegetarian", 35, 110, ["shellfish"],
       ("prawns", 100, "g", "protein"), ("rice", 80, "g", "grains"), ("onion", 40, "g", "produce"),
       ("tomato", 40, "g", "produce")),
]
