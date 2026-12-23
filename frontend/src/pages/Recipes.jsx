import { useState } from 'react'
import { Clock, Leaf } from 'lucide-react'
import MacroDonut, { MacroLegend } from '../components/MacroDonut.jsx'
import { Dialog, Segmented } from '../components/ui.jsx'
import { MEALS } from '../data/mealPlan.js'
import { RECIPES, RECIPE_FILTERS, matchesFilter, recipeNutrition } from '../data/recipes.js'
import { dayKey, timeHM } from '../lib/dates.js'
import { editDay, newId, useStore } from '../lib/store.jsx'

export default function Recipes({ date = dayKey() }) {
  const { state } = useStore()
  const [filter, setFilter] = useState(state.profile.diet === 'vegetarian' ? 'Vegetarian' : 'All')
  const [open, setOpen] = useState(null)
  const list = RECIPES.filter((r) => matchesFilter(r, filter))

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="row" role="group" aria-label="Filter recipes" style={{ gap: 8 }}>
        {RECIPE_FILTERS.map((f) => (
          <button key={f} className="btn" aria-pressed={filter === f} onClick={() => setFilter(f)} style={filter === f ? { background: 'var(--text)', color: 'var(--bg)', borderColor: 'var(--text)' } : { minHeight: 40 }}>
            {f}
          </button>
        ))}
      </div>

      <div className="grid">
        {list.map((r) => {
          const n = recipeNutrition(r)
          return (
            <article key={r.id} className="card" style={{ gap: 14, overflow: 'hidden' }}>
              <div style={{ height: 6, margin: '-22px -22px 0', background: r.color }} aria-hidden="true" />
              <div className="row" style={{ gap: 16, flexWrap: 'nowrap', alignItems: 'center' }}>
                <MacroDonut {...n} size={84} />
                <div className="stack" style={{ gap: 6, minWidth: 0 }}>
                  <span className="lbl">{r.meal}</span>
                  <h3 className="x" style={{ fontSize: 17, lineHeight: 1.1 }}>{r.name}</h3>
                  <span className="m small soft">{Math.round(n.p)} g protein{n.est ? ' · est.' : ''}</span>
                </div>
              </div>
              <div className="row" style={{ gap: 6 }}>
                <span className="tag" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Clock size={11} aria-hidden="true" /> {r.minutes} MIN</span>
                {r.veg && <span className="tag" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--mint)', borderColor: 'var(--mint-line)' }}><Leaf size={11} aria-hidden="true" /> VEG</span>}
                {r.tags.map((t) => <span key={t} className="tag">{t.toUpperCase()}</span>)}
              </div>
              <button className="btn" style={{ marginTop: 'auto' }} onClick={() => setOpen(r)}>View recipe</button>
            </article>
          )
        })}
      </div>
      <p className="muted small">Nutrition is calculated from typical values for each ingredient, for one serving. Recipes with paneer or similar foods that vary a lot are marked “est.”</p>

      {open && <RecipeDialog recipe={open} date={date} onClose={() => setOpen(null)} />}
    </div>
  )
}

function RecipeDialog({ recipe, date, onClose }) {
  const { state, update, notify } = useStore()
  const [servings, setServings] = useState(1)
  const [meal, setMeal] = useState(MEALS.indexOf(recipe.meal))
  const n = recipeNutrition(recipe, servings)

  function log() {
    const slot = MEALS[meal]
    update((d) => {
      const day = editDay(d, date)
      day.foods.push({
        id: newId(),
        meal: slot,
        time: date === dayKey() ? timeHM() : '12:00',
        name: recipe.name,
        amount: servings === 1 ? '1 serving' : `${servings} servings`,
        source: 'recipe',
        recipeId: recipe.id,
        est: n.est,
        kcal: n.kcal,
        p: n.p,
        c: n.c,
        f: n.f,
      })
      if (!day.plan[slot]) day.plan[slot] = 'replaced'
    })
    notify(`${recipe.name} logged to ${slot.toLowerCase()}`)
    onClose()
  }

  return (
    <Dialog title={recipe.name} onClose={onClose}>
      <div className="row" style={{ gap: 18, flexWrap: 'nowrap' }}>
        <MacroDonut {...n} size={110} />
        <div className="stack" style={{ gap: 8 }}>
          <span className="soft small">{recipe.minutes} min · {recipe.veg ? 'vegetarian' : 'contains meat, fish or egg'}</span>
          <MacroLegend p={n.p} c={n.c} f={n.f} />
        </div>
      </div>

      <section className="stack" style={{ gap: 8 }}>
        <span className="lbl">Ingredients {servings !== 1 ? `· ${servings} servings` : ''}</span>
        <ul className="list">
          {n.items.map((i) => (
            <li key={i.food.id} style={{ minHeight: 36, padding: '6px 0' }}>
              <span className="small">{i.food.name}</span>
              <span className="m small soft">{Math.round(i.grams)} g · {i.kcal} kcal</span>
            </li>
          ))}
        </ul>
        <span className="muted small">Plus salt, pepper and spices to taste (no meaningful calories).</span>
      </section>

      <section className="stack" style={{ gap: 8 }}>
        <span className="lbl">Method</span>
        <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8, lineHeight: 1.5 }}>
          {recipe.steps.map((s) => <li key={s}>{s}</li>)}
        </ol>
      </section>

      <section className="stack" style={{ gap: 12, paddingTop: 12, borderTop: '1px solid var(--line)' }}>
        <Segmented label="Servings" options={['½', '1', '1½', '2']} value={[0.5, 1, 1.5, 2].indexOf(servings)} onChange={(i) => setServings([0.5, 1, 1.5, 2][i])} />
        <Segmented label="Log to" options={MEALS} value={meal} onChange={setMeal} />
        <button className="btn btn-primary btn-big" onClick={log}>
          I ate this · {n.kcal} kcal
        </button>
        {state.profile.diet === 'vegetarian' && !recipe.veg && <p className="small" style={{ color: 'var(--ember-soft)' }}>Heads up: this one isn’t vegetarian.</p>}
      </section>
    </Dialog>
  )
}
