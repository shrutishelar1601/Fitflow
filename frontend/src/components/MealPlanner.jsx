import { ClipboardCopy, ShoppingBasket, Sparkles } from 'lucide-react'
import { MEALS } from '../data/mealPlan.js'
import { RECIPES } from '../data/recipes.js'
import { prettyDay } from '../lib/dates.js'
import { groceryAmount as amount, groceryList, nextDays } from '../lib/foodlog.js'
import { useStore } from '../lib/store.jsx'

export default function MealPlanner() {
  const { state, update, notify } = useStore()
  const days = nextDays()
  const veg = state.profile.diet === 'vegetarian'
  const recipes = RECIPES.filter((r) => !veg || r.veg)
  const grocery = groceryList(state)
  const ticked = state.grocery ?? {}
  const plannedCount = days.reduce((s, k) => s + Object.keys(state.mealPlans?.[k] ?? {}).length, 0)

  function setSlot(key, meal, recipeId) {
    update((d) => {
      d.mealPlans ??= {}
      const day = (d.mealPlans[key] ??= {})
      if (recipeId) day[meal] = recipeId
      else delete day[meal]
      if (!Object.keys(day).length) delete d.mealPlans[key]
    })
  }

  // Fill empty slots with recipes that suit that meal, rotating so the
  // week has variety.
  function suggestWeek() {
    update((d) => {
      d.mealPlans ??= {}
      days.forEach((key, di) => {
        const day = (d.mealPlans[key] ??= {})
        for (const meal of MEALS) {
          if (day[meal]) continue
          const fits = recipes.filter((r) => r.meal === meal)
          if (fits.length) day[meal] = fits[(di + MEALS.indexOf(meal)) % fits.length].id
        }
        if (!Object.keys(day).length) delete d.mealPlans[key]
      })
    })
    notify('Week filled with recipe ideas. Change any you like.')
  }

  function clearWeek() {
    update((d) => {
      for (const key of days) delete d.mealPlans?.[key]
    })
  }

  async function copyList() {
    const text = grocery.map((g) => `${ticked[g.food.id] ? '✓' : '•'} ${g.food.name} — ${amount(g.grams)}`).join('\n')
    try {
      await navigator.clipboard.writeText(`FitFlow grocery list\n\n${text}`)
      notify('Grocery list copied')
    } catch {
      notify('Could not copy. Select the list and copy it by hand.')
    }
  }

  return (
    <div className="stack" style={{ gap: 24 }}>
      <section className="card" aria-label="Meal planner">
        <div className="between" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div className="stack" style={{ gap: 4 }}>
            <h2 className="x card-title">Next 7 days</h2>
            <span className="soft small">Pick a recipe for any meal. Empty slots keep the usual suggestion.</span>
          </div>
          <div className="row">
            <button className="btn" onClick={suggestWeek}><Sparkles size={16} aria-hidden="true" /> Suggest a week</button>
            {plannedCount > 0 && <button className="btn-link" onClick={clearWeek}>Clear</button>}
          </div>
        </div>

        <div className="planner" role="table" aria-label="Recipes planned per day and meal">
          <span role="columnheader" />
          {MEALS.map((m) => <span key={m} className="lbl" role="columnheader">{m}</span>)}
          {days.map((key, i) => (
            <div key={key} role="row" style={{ display: 'contents' }}>
              <span role="rowheader" className="m small" style={{ alignSelf: 'center' }}>{i === 0 ? 'Today' : prettyDay(key)}</span>
              {MEALS.map((meal) => {
                const value = state.mealPlans?.[key]?.[meal] ?? ''
                const suits = recipes.filter((r) => r.meal === meal)
                const other = recipes.filter((r) => r.meal !== meal)
                return (
                  <select key={meal} role="cell" aria-label={`${meal}, ${i === 0 ? 'today' : prettyDay(key)}`} className={value ? 'set' : ''} value={value} onChange={(e) => setSlot(key, meal, e.target.value)}>
                    <option value="">Usual suggestion</option>
                    {suits.length > 0 && <optgroup label={`Good for ${meal.toLowerCase()}`}>{suits.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</optgroup>}
                    <optgroup label="Other recipes">{other.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</optgroup>
                  </select>
                )
              })}
            </div>
          ))}
        </div>
      </section>

      <section className="card" aria-label="Grocery list">
        <div className="between" style={{ flexWrap: 'wrap', gap: 10 }}>
          <h2 className="x card-title" style={{ display: 'flex', gap: 10, alignItems: 'center' }}><ShoppingBasket size={20} aria-hidden="true" /> Grocery list</h2>
          {grocery.length > 0 && (
            <div className="row">
              <button className="btn" onClick={copyList}><ClipboardCopy size={16} aria-hidden="true" /> Copy</button>
              {Object.keys(ticked).length > 0 && <button className="btn-link" onClick={() => update((d) => { d.grocery = {} })}>Untick all</button>}
            </div>
          )}
        </div>
        {grocery.length ? (
          <ul className="list">
            {grocery.map((g) => (
              <li key={g.food.id}>
                <label className={`check-row ${ticked[g.food.id] ? 'done' : ''}`} style={{ flex: 1 }}>
                  <input type="checkbox" checked={!!ticked[g.food.id]} onChange={(e) => update((d) => { d.grocery ??= {}; if (e.target.checked) d.grocery[g.food.id] = true; else delete d.grocery[g.food.id] })} />
                  <span>{g.food.name}</span>
                </label>
                <span className="m small soft">{amount(g.grams)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="soft small">Plan a few recipes above and everything you need to buy appears here, added up for the week.</p>
        )}
        <p className="muted small">Amounts are for one serving of each planned recipe. Salt, pepper and spices aren’t listed.</p>
      </section>
    </div>
  )
}
