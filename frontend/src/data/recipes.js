// Healthy, simple recipes. Every ingredient comes from the food list,
// so nutrition is CALCULATED from typical values — never typed in by hand.
// Amounts are for one serving. `veg: true` means no meat, fish or egg.

import { foodById, nutritionFor } from './foods.js'

export const RECIPES = [
  {
    id: 'overnight-oats',
    name: 'Overnight protein oats',
    meal: 'Breakfast',
    minutes: 5,
    veg: true,
    tags: ['High protein', 'Make ahead'],
    color: '#9aa6ff',
    ingredients: [['oats', 40], ['milk2', 200], ['greek-yogurt', 100], ['chia', 10], ['strawberries', 80]],
    steps: [
      'Stir oats, milk, yogurt and chia together in a jar.',
      'Cover and leave in the fridge overnight (or at least 4 hours).',
      'Top with sliced strawberries in the morning. Eat cold.',
    ],
  },
  {
    id: 'masala-omelette',
    name: 'Masala omelette & toast',
    meal: 'Breakfast',
    minutes: 12,
    veg: false,
    tags: ['Quick', 'Veg-packed'],
    color: '#ffb49a',
    ingredients: [['egg', 100], ['onion', 30], ['tomato', 40], ['spinach', 30], ['olive-oil', 5], ['bread-ww', 32]],
    steps: [
      'Finely chop the onion, tomato and spinach.',
      'Beat 2 eggs with a pinch of salt, pepper and turmeric, then stir in the vegetables.',
      'Cook in a lightly oiled pan on medium heat, 2–3 minutes each side. Serve with toast.',
    ],
  },
  {
    id: 'chickpea-salad',
    name: 'Crunchy chickpea salad',
    meal: 'Lunch',
    minutes: 10,
    veg: true,
    tags: ['High fibre', 'Quick', 'No cooking'],
    color: '#8be8c0',
    ingredients: [['chickpeas', 150], ['cucumber', 80], ['tomato', 80], ['onion', 30], ['lemon', 15], ['olive-oil', 7]],
    steps: [
      'Rinse and drain the chickpeas.',
      'Dice cucumber, tomato and onion into small pieces.',
      'Toss everything with lemon juice, olive oil, salt, pepper and a pinch of cumin.',
    ],
  },
  {
    id: 'paneer-tikka-bowl',
    name: 'Paneer tikka rice bowl',
    meal: 'Dinner',
    minutes: 25,
    veg: true,
    tags: ['High protein', 'Post-workout'],
    color: '#ff6a3d',
    ingredients: [['paneer', 100], ['curd', 50], ['bell-pepper', 80], ['onion', 40], ['rice-brown', 150]],
    steps: [
      'Cube the paneer, pepper and onion. Mix curd with chilli powder, garam masala, salt and lemon.',
      'Coat everything in the curd mix and rest for 10 minutes.',
      'Grill or pan-roast on high heat until charred at the edges, about 8 minutes. Serve over rice.',
    ],
  },
  {
    id: 'dal-palak',
    name: 'Dal palak with brown rice',
    meal: 'Lunch',
    minutes: 30,
    veg: true,
    tags: ['High fibre', 'Comfort food'],
    color: '#e8c56b',
    ingredients: [['lentils', 200], ['spinach', 60], ['tomato', 50], ['ghee', 5], ['rice-brown', 150]],
    steps: [
      'Cook lentils with turmeric and water until soft (or use leftover dal).',
      'Heat ghee, add cumin seeds, garlic and chopped tomato; cook 3 minutes.',
      'Stir in the dal and spinach, simmer 5 minutes until the spinach wilts. Serve with rice.',
    ],
  },
  {
    id: 'tofu-stir-fry',
    name: 'Tofu & veg stir-fry with quinoa',
    meal: 'Dinner',
    minutes: 20,
    veg: true,
    tags: ['High protein', 'Post-workout'],
    color: '#8be8c0',
    ingredients: [['tofu', 150], ['broccoli', 90], ['bell-pepper', 60], ['mushrooms', 60], ['olive-oil', 7], ['quinoa', 150]],
    steps: [
      'Press the tofu dry with a towel and cut into cubes.',
      'Fry tofu in oil on high heat until golden, about 6 minutes. Set aside.',
      'Stir-fry the vegetables 4 minutes, add tofu back with soy sauce and ginger. Serve on quinoa.',
    ],
  },
  {
    id: 'lemon-chicken',
    name: 'Lemon chicken, sweet potato & greens',
    meal: 'Dinner',
    minutes: 30,
    veg: false,
    tags: ['High protein', 'Post-workout'],
    color: '#ffb49a',
    ingredients: [['chicken', 140], ['sweet-potato', 150], ['broccoli', 90], ['olive-oil', 7], ['lemon', 10]],
    steps: [
      'Cube the sweet potato, toss with half the oil and roast at 200 °C for 25 minutes.',
      'Season chicken with lemon, garlic, salt and pepper; pan-cook 5–6 minutes per side until cooked through.',
      'Steam the broccoli for 4 minutes. Plate everything and squeeze over the rest of the lemon.',
    ],
  },
  {
    id: 'salmon-quinoa',
    name: 'Salmon with quinoa & peas',
    meal: 'Dinner',
    minutes: 20,
    veg: false,
    tags: ['High protein', 'Omega-3'],
    color: '#9aa6ff',
    ingredients: [['salmon', 120], ['quinoa', 150], ['peas', 80], ['lemon', 10]],
    steps: [
      'Season the salmon with salt, pepper and lemon.',
      'Bake at 200 °C for 12–15 minutes, or pan-cook skin-side down for 6 minutes, then 2 more.',
      'Warm the peas and fold them through the quinoa. Serve the salmon on top.',
    ],
  },
  {
    id: 'rajma-bowl',
    name: 'Rajma bowl',
    meal: 'Lunch',
    minutes: 25,
    veg: true,
    tags: ['High fibre', 'Comfort food'],
    color: '#e8c56b',
    ingredients: [['kidney-beans', 180], ['onion', 40], ['tomato', 80], ['rice-brown', 150], ['curd', 50]],
    steps: [
      'Sauté chopped onion with ginger and garlic until soft.',
      'Add tomato and rajma masala; cook until it thickens, about 6 minutes.',
      'Add the beans with a splash of water and simmer 10 minutes. Serve with rice and a spoon of curd.',
    ],
  },
  {
    id: 'peanut-smoothie',
    name: 'Banana peanut smoothie',
    meal: 'Snack',
    minutes: 5,
    veg: true,
    tags: ['Post-workout', 'Quick'],
    color: '#e8c56b',
    ingredients: [['banana', 118], ['milk2', 250], ['peanut-butter', 16], ['oats', 20]],
    steps: [
      'Add everything to a blender.',
      'Blend for 30–45 seconds until smooth. Add ice if you like it cold.',
      'Drink within an hour of training for an easy carb and protein top-up.',
    ],
  },
  {
    id: 'yogurt-berry-bowl',
    name: 'Greek yogurt berry bowl',
    meal: 'Snack',
    minutes: 3,
    veg: true,
    tags: ['High protein', 'Quick', 'No cooking'],
    color: '#ff8a8a',
    ingredients: [['greek-yogurt', 170], ['strawberries', 100], ['almonds', 15], ['honey', 7]],
    steps: [
      'Spoon the yogurt into a bowl.',
      'Top with sliced strawberries and roughly chopped almonds.',
      'Drizzle with honey.',
    ],
  },
  {
    id: 'egg-avocado-toast',
    name: 'Egg & avocado toast',
    meal: 'Breakfast',
    minutes: 10,
    veg: false,
    tags: ['Quick', 'Healthy fats'],
    color: '#8be8c0',
    ingredients: [['bread-ww', 64], ['avocado', 50], ['egg', 100]],
    steps: [
      'Toast two slices of bread.',
      'Mash the avocado with salt, pepper and a squeeze of lemon; spread it on the toast.',
      'Top with 2 boiled or poached eggs and a pinch of chilli flakes.',
    ],
  },
]

export const RECIPE_FILTERS = ['All', 'Vegetarian', 'High protein', 'Post-workout', 'Quick']

// Calculated nutrition for a number of servings.
export function recipeNutrition(recipe, servings = 1) {
  const items = recipe.ingredients.map(([id, grams]) => {
    const food = foodById(id)
    return { food, grams: grams * servings, ...nutritionFor(food, grams * servings) }
  })
  const sum = (k) => Math.round(items.reduce((s, i) => s + i[k], 0) * 10) / 10
  return {
    items,
    kcal: Math.round(items.reduce((s, i) => s + i.kcal, 0)),
    p: sum('p'),
    c: sum('c'),
    f: sum('f'),
    est: items.some((i) => i.food.est),
  }
}

export function matchesFilter(recipe, filter) {
  if (filter === 'All') return true
  if (filter === 'Vegetarian') return recipe.veg
  if (filter === 'Quick') return recipe.minutes <= 15
  return recipe.tags.includes(filter)
}
