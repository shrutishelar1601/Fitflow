// Built-in food list. Values are per 100 g and are typical figures
// based on USDA FoodData Central entries for the plain food.
// Real products vary (brands, recipes, oil), so the app always labels
// these as "TYPICAL" and lets the user edit or add their own.
// Foods marked `est: true` vary a lot by recipe or brand, so they are
// shown as estimates.

export const FOOD_SOURCE_NOTE =
  'Typical values per 100 g, based on USDA FoodData Central. Packaged and home-cooked food varies — adjust or add your own.'

export const FOODS = [
  { id: 'oats', name: 'Rolled oats (dry)', per100: { kcal: 379, p: 13.2, c: 67.7, f: 6.5 }, serving: 40, unit: '40 g' },
  { id: 'milk2', name: 'Milk, 2%', per100: { kcal: 50, p: 3.3, c: 4.8, f: 2.0 }, serving: 250, unit: '1 glass · 250 ml' },
  { id: 'banana', name: 'Banana', per100: { kcal: 89, p: 1.1, c: 22.8, f: 0.3 }, serving: 118, unit: '1 medium' },
  { id: 'apple', name: 'Apple', per100: { kcal: 52, p: 0.3, c: 13.8, f: 0.2 }, serving: 182, unit: '1 medium' },
  { id: 'orange', name: 'Orange', per100: { kcal: 47, p: 0.9, c: 11.8, f: 0.1 }, serving: 130, unit: '1 medium' },
  { id: 'egg', name: 'Egg, boiled', per100: { kcal: 155, p: 12.6, c: 1.1, f: 10.6 }, serving: 50, unit: '1 large' },
  { id: 'chicken', name: 'Chicken breast, cooked', per100: { kcal: 165, p: 31, c: 0, f: 3.6 }, serving: 120, unit: '120 g' },
  { id: 'salmon', name: 'Salmon, cooked', per100: { kcal: 206, p: 22.1, c: 0, f: 12.4 }, serving: 120, unit: '120 g' },
  { id: 'tofu', name: 'Tofu, firm', per100: { kcal: 144, p: 17.3, c: 2.8, f: 8.7 }, serving: 100, unit: '100 g' },
  { id: 'paneer', name: 'Paneer', per100: { kcal: 321, p: 25, c: 3.6, f: 25 }, serving: 100, unit: '100 g', est: true },
  { id: 'lentils', name: 'Lentils / dal, boiled (no oil)', per100: { kcal: 116, p: 9.0, c: 20.1, f: 0.4 }, serving: 200, unit: '1 bowl · 200 g' },
  { id: 'chickpeas', name: 'Chickpeas, boiled', per100: { kcal: 164, p: 8.9, c: 27.4, f: 2.6 }, serving: 150, unit: '150 g' },
  { id: 'rice-white', name: 'White rice, cooked', per100: { kcal: 130, p: 2.7, c: 28.2, f: 0.3 }, serving: 150, unit: '1 cup · 150 g' },
  { id: 'rice-brown', name: 'Brown rice, cooked', per100: { kcal: 123, p: 2.7, c: 25.6, f: 1.0 }, serving: 150, unit: '1 cup · 150 g' },
  { id: 'pasta', name: 'Pasta, cooked', per100: { kcal: 158, p: 5.8, c: 30.9, f: 0.9 }, serving: 180, unit: '180 g' },
  { id: 'bread-ww', name: 'Whole-wheat bread', per100: { kcal: 252, p: 12.4, c: 42.7, f: 3.5 }, serving: 32, unit: '1 slice' },
  { id: 'roti', name: 'Roti / chapati, whole wheat', per100: { kcal: 297, p: 9.8, c: 46, f: 7.5 }, serving: 40, unit: '1 roti', est: true },
  { id: 'potato', name: 'Potato, boiled', per100: { kcal: 87, p: 1.9, c: 20.1, f: 0.1 }, serving: 150, unit: '1 medium' },
  { id: 'sweet-potato', name: 'Sweet potato, baked', per100: { kcal: 90, p: 2.0, c: 20.7, f: 0.2 }, serving: 130, unit: '1 medium' },
  { id: 'broccoli', name: 'Broccoli', per100: { kcal: 34, p: 2.8, c: 6.6, f: 0.4 }, serving: 90, unit: '1 cup' },
  { id: 'spinach', name: 'Spinach, raw', per100: { kcal: 23, p: 2.9, c: 3.6, f: 0.4 }, serving: 30, unit: '1 cup' },
  { id: 'avocado', name: 'Avocado', per100: { kcal: 160, p: 2.0, c: 8.5, f: 14.7 }, serving: 75, unit: '½ fruit' },
  { id: 'greek-yogurt', name: 'Greek yogurt, plain, non-fat', per100: { kcal: 59, p: 10.2, c: 3.6, f: 0.4 }, serving: 170, unit: '1 pot · 170 g' },
  { id: 'curd', name: 'Curd / yogurt, plain, whole milk', per100: { kcal: 61, p: 3.5, c: 4.7, f: 3.3 }, serving: 150, unit: '1 bowl' },
  { id: 'cheddar', name: 'Cheddar cheese', per100: { kcal: 403, p: 24.9, c: 1.3, f: 33.1 }, serving: 30, unit: '30 g' },
  { id: 'peanut-butter', name: 'Peanut butter', per100: { kcal: 588, p: 25, c: 20, f: 50 }, serving: 16, unit: '1 tbsp' },
  { id: 'almonds', name: 'Almonds', per100: { kcal: 579, p: 21.2, c: 21.6, f: 49.9 }, serving: 28, unit: 'small handful' },
  { id: 'olive-oil', name: 'Olive oil', per100: { kcal: 884, p: 0, c: 0, f: 100 }, serving: 10, unit: '2 tsp' },
  { id: 'ghee', name: 'Ghee', per100: { kcal: 876, p: 0.3, c: 0, f: 99.5 }, serving: 5, unit: '1 tsp' },
  { id: 'whey', name: 'Whey protein powder', per100: { kcal: 400, p: 80, c: 8, f: 6 }, serving: 30, unit: '1 scoop', est: true },
  { id: 'quinoa', name: 'Quinoa, cooked', per100: { kcal: 120, p: 4.4, c: 21.3, f: 1.9 }, serving: 150, unit: '1 cup · 150 g' },
  { id: 'kidney-beans', name: 'Kidney beans / rajma, boiled', per100: { kcal: 127, p: 8.7, c: 22.8, f: 0.5 }, serving: 180, unit: '1 bowl · 180 g' },
  { id: 'peas', name: 'Green peas, boiled', per100: { kcal: 84, p: 5.4, c: 15.6, f: 0.2 }, serving: 80, unit: '½ cup' },
  { id: 'tomato', name: 'Tomato', per100: { kcal: 18, p: 0.9, c: 3.9, f: 0.2 }, serving: 120, unit: '1 medium' },
  { id: 'onion', name: 'Onion', per100: { kcal: 40, p: 1.1, c: 9.3, f: 0.1 }, serving: 110, unit: '1 medium' },
  { id: 'cucumber', name: 'Cucumber', per100: { kcal: 15, p: 0.7, c: 3.6, f: 0.1 }, serving: 100, unit: '½ cucumber' },
  { id: 'bell-pepper', name: 'Bell pepper, red', per100: { kcal: 31, p: 1.0, c: 6.0, f: 0.3 }, serving: 120, unit: '1 medium' },
  { id: 'mushrooms', name: 'Mushrooms', per100: { kcal: 22, p: 3.1, c: 3.3, f: 0.3 }, serving: 70, unit: '1 cup' },
  { id: 'carrot', name: 'Carrot', per100: { kcal: 41, p: 0.9, c: 9.6, f: 0.2 }, serving: 60, unit: '1 medium' },
  { id: 'strawberries', name: 'Strawberries', per100: { kcal: 32, p: 0.7, c: 7.7, f: 0.3 }, serving: 150, unit: '1 cup' },
  { id: 'chia', name: 'Chia seeds', per100: { kcal: 486, p: 16.5, c: 42.1, f: 30.7 }, serving: 10, unit: '1 tbsp' },
  { id: 'honey', name: 'Honey', per100: { kcal: 304, p: 0.3, c: 82.4, f: 0 }, serving: 7, unit: '1 tsp' },
  { id: 'lemon', name: 'Lemon juice', per100: { kcal: 22, p: 0.4, c: 6.9, f: 0.2 }, serving: 15, unit: '1 tbsp' },
]

export const foodById = (id) => FOODS.find((f) => f.id === id)

// Nutrition for a given weight of a built-in food, rounded for display.
export function nutritionFor(food, grams) {
  const k = grams / 100
  return {
    kcal: Math.round(food.per100.kcal * k),
    p: Math.round(food.per100.p * k * 10) / 10,
    c: Math.round(food.per100.c * k * 10) / 10,
    f: Math.round(food.per100.f * k * 10) / 10,
  }
}
