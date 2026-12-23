// Shortcuts that make logging food faster: recent foods, favourites,
// copying a meal from yesterday.

import { addDays, dayKey, timeHM } from './dates.js'
import { editDay, getDay, newId } from './store.jsx'
import { mealPlan } from '../data/mealPlan.js'
import { RECIPES, recipeNutrition } from '../data/recipes.js'

// What identifies "the same food" across days.
export function foodKey(entry) {
  if (entry.foodId) return `food:${entry.foodId}:${entry.grams ?? ''}`
  if (entry.recipeId) return `recipe:${entry.recipeId}:${entry.amount ?? ''}`
  return `name:${entry.name.trim().toLowerCase()}:${entry.amount ?? ''}`
}

// A logged entry without its id/meal/time, so it can be logged again.
export function templateOf(entry) {
  // eslint-disable-next-line no-unused-vars
  const { id, meal, time, ...rest } = entry
  return { ...rest, key: foodKey(entry) }
}

// Most recently eaten foods (newest first, no duplicates).
export function recentFoods(state, limit = 10) {
  const seen = new Set()
  const out = []
  const keys = Object.keys(state.days).sort().reverse()
  for (const k of keys) {
    const foods = state.days[k].foods ?? []
    for (let i = foods.length - 1; i >= 0; i--) {
      const t = templateOf(foods[i])
      if (seen.has(t.key)) continue
      seen.add(t.key)
      out.push(t)
      if (out.length >= limit) return out
    }
  }
  return out
}

export function isFavorite(state, key) {
  return (state.favorites ?? []).some((f) => f.key === key)
}

// Inside update(): star or un-star a food.
export function toggleFavorite(draft, template) {
  const list = draft.favorites ?? (draft.favorites = [])
  const i = list.findIndex((f) => f.key === template.key)
  if (i >= 0) list.splice(i, 1)
  else list.unshift(template)
}

export function yesterdaysMeal(state, date, meal) {
  return getDay(state, addDays(date, -1)).foods.filter((f) => f.meal === meal)
}

// Inside update(): log one or more saved foods to a meal.
export function logTemplates(draft, date, meal, templates, profile) {
  const day = editDay(draft, date)
  const time = date === dayKey() ? timeHM() : mealPlan(profile.diet)[meal].time
  for (const t of templates) {
    // eslint-disable-next-line no-unused-vars
    const { key, ...entry } = templateOf(t)
    day.foods.push({ ...entry, id: newId(), meal, time })
  }
  if (!day.plan[meal]) day.plan[meal] = 'replaced'
}

const round1 = (n) => Math.round(n * 10) / 10

// Nutrition for a packaged food from its "per 100 g" label values.
export function fromPer100(per100, grams) {
  const k = grams / 100
  return { kcal: Math.round(per100.kcal * k), p: round1(per100.p * k), c: round1(per100.c * k), f: round1(per100.f * k) }
}

const PLAN_DAYS = 7

export function nextDays() {
  const today = dayKey()
  return Array.from({ length: PLAN_DAYS }, (_, i) => addDays(today, i))
}

export function groceryAmount(grams) {
  return grams >= 1000 ? `${(grams / 1000).toFixed(grams >= 10000 ? 0 : 1)} kg` : `${Math.round(grams)} g`
}

// Everything needed for the recipes planned over the next week.
export function groceryList(state) {
  const totals = new Map()
  for (const key of nextDays()) {
    for (const recipeId of Object.values(state.mealPlans?.[key] ?? {})) {
      const r = RECIPES.find((x) => x.id === recipeId)
      if (!r) continue
      for (const it of recipeNutrition(r).items) {
        const prev = totals.get(it.food.id) ?? { food: it.food, grams: 0, uses: 0 }
        prev.grams += it.grams
        prev.uses += 1
        totals.set(it.food.id, prev)
      }
    }
  }
  return [...totals.values()].sort((a, b) => a.food.name.localeCompare(b.food.name))
}

