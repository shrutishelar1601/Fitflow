import { useState } from 'react'
import { ChevronLeft, ChevronRight, Pencil, Plus } from 'lucide-react'
import { AddFoodDialog, EditFoodDialog } from '../components/FoodDialogs.jsx'
import { MacroBar, SourceTag } from '../components/ui.jsx'
import { MEALS } from '../data/mealPlan.js'
import { addDays, dayKey, prettyDay } from '../lib/dates.js'
import { dayTotals, planSlot, plannedKcal } from '../lib/logic.js'
import { editDay, getDay, newId, useStore } from '../lib/store.jsx'
import Recipes from './Recipes.jsx'

export default function Fuel() {
  const { state, update, notify } = useStore()
  const today = dayKey()
  const [date, setDate] = useState(today)
  const [adding, setAdding] = useState(null)
  const [editing, setEditing] = useState(null)
  const [tab, setTab] = useState('log')

  const p = state.profile
  const day = getDay(state, date)
  const totals = dayTotals(day)
  const planned = plannedKcal(day, p.diet)
  const loggedPct = Math.min(100, (totals.kcal / p.kcal) * 100)

  function ateThePlan(meal) {
    const slot = planSlot(p.diet, meal)
    update((d) => {
      const dd = editDay(d, date)
      for (const it of slot.items) {
        dd.foods.push({ id: newId(), meal, time: slot.time, foodId: it.food.id, name: it.food.name, grams: it.grams, source: 'typical', est: !!it.food.est, kcal: it.kcal, p: it.p, c: it.c, f: it.f })
      }
      dd.plan[meal] = 'eaten'
    })
    notify(`${meal} logged`)
  }

  function setPlan(meal, value) {
    update((d) => {
      const dd = editDay(d, date)
      if (value) dd.plan[meal] = value
      else delete dd.plan[meal]
    })
  }

  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="between" style={{ alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <div className="stack" style={{ gap: 10 }}>
          <span className="lbl">Fuel</span>
          <h1 className="x" style={{ fontSize: 'clamp(30px, 3.4vw, 44px)', lineHeight: 1 }}>{tab === 'log' ? 'Food log' : 'Recipes'}</h1>
          <div className="seg" role="group" aria-label="Fuel section" style={{ width: 260 }}>
            <button aria-pressed={tab === 'log'} onClick={() => setTab('log')}>Food log</button>
            <button aria-pressed={tab === 'recipes'} onClick={() => setTab('recipes')}>Recipes</button>
          </div>
        </div>
        <div className="row" role="group" aria-label="Choose day">
          <button className="icon-btn" aria-label="Previous day" onClick={() => setDate(addDays(date, -1))}><ChevronLeft size={18} /></button>
          <span className="m" style={{ minWidth: 120, textAlign: 'center' }}>{date === today ? 'Today' : prettyDay(date)}</span>
          <button className="icon-btn" aria-label="Next day" onClick={() => setDate(addDays(date, 1))} disabled={date >= today}><ChevronRight size={18} /></button>
        </div>
      </div>

      {tab === 'recipes' && <Recipes date={date} />}
      {tab === 'log' && <>
      <div className="grid-wide">
        <section className="card" aria-label="Totals">
          <div className="between">
            <span className="row" style={{ alignItems: 'baseline', gap: 8 }}>
              <span className="m" style={{ fontSize: 40, fontWeight: 600 }}>{totals.kcal.toLocaleString()}</span>
              <span className="m muted">/ {p.kcal.toLocaleString()} kcal logged</span>
            </span>
          </div>
          <div className="bar" style={{ height: 10 }} aria-hidden="true">
            <span style={{ width: `${loggedPct}%` }} />
            <span className="plan" style={{ width: `${Math.min(100 - loggedPct, (planned / p.kcal) * 100)}%` }} />
          </div>
          <p className="muted small">Solid = logged. Striped = still planned (~{planned} kcal) — it only counts once you log it.</p>
        </section>
        <section className="card" aria-label="Macros">
          <MacroBar label="Protein" value={totals.p} target={p.protein} unit="g" />
          <MacroBar label="Carbs" value={totals.c} target={p.carbs} unit="g" />
          <MacroBar label="Fat" value={totals.f} target={p.fat} unit="g" />
        </section>
      </div>

      <div className="grid">
        {MEALS.map((meal) => {
          const entries = day.foods.filter((f) => f.meal === meal)
          const kcal = entries.reduce((s, f) => s + f.kcal, 0)
          const status = day.plan[meal]
          const slot = planSlot(p.diet, meal)
          return (
            <section key={meal} className="card" aria-label={meal}>
              <div className="between">
                <h2 className="x card-title">{meal}</h2>
                {entries.length ? <span className="lbl" style={{ color: 'var(--mint)' }}>Logged · {kcal}</span> : status === 'skipped' ? <span className="lbl">Skipped</span> : <span className="lbl">Planned · ~{slot.kcal}</span>}
              </div>

              {entries.length > 0 && (
                <ul className="list">
                  {entries.map((e) => (
                    <li key={e.id}>
                      <span style={{ minWidth: 0 }}>
                        {e.name} <span className="m muted small">{e.grams ? `${e.grams} g` : e.amount}</span>
                      </span>
                      <span className="row" style={{ gap: 8, flexWrap: 'nowrap' }}>
                        <span className="m" style={{ fontSize: 14 }}>{e.est ? '~' : ''}{e.kcal}</span>
                        <SourceTag entry={e} />
                        <button className="icon-btn sm" aria-label={`Edit ${e.name}`} onClick={() => setEditing(e)}><Pencil size={14} /></button>
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              {!status && (
                <div className="planned" style={{ borderRadius: 12, padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <span className="lbl">Suggested · {slot.time}</span>
                  <span className="soft small">{slot.items.map((i) => `${i.food.name} (${i.grams} g)`).join(' · ')}</span>
                  <span className="m small soft">~{slot.kcal} kcal · not counted yet</span>
                  <div className="row">
                    <button className="btn btn-light" onClick={() => ateThePlan(meal)}>I ate this</button>
                    <button className="btn" onClick={() => setAdding(meal)}>Something else</button>
                    <button className="btn-link" onClick={() => setPlan(meal, 'skipped')}>Skip</button>
                    <button className="btn-link" onClick={() => setTab('recipes')}>Recipe ideas</button>
                  </div>
                </div>
              )}

              {status && (
                <div className="row">
                  <button className="btn" onClick={() => setAdding(meal)}><Plus size={16} /> Add food</button>
                  {!entries.length && <button className="btn-link" onClick={() => setPlan(meal, null)}>Show suggestion again</button>}
                </div>
              )}
            </section>
          )
        })}
      </div>

      </>}

      {adding && <AddFoodDialog date={date} meal={adding} onClose={() => setAdding(null)} />}
      {editing && <EditFoodDialog date={date} entry={editing} onClose={() => setEditing(null)} />}
    </div>
  )
}
