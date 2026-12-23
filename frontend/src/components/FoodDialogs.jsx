import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { FOODS, FOOD_SOURCE_NOTE, foodById, nutritionFor } from '../data/foods.js'
import { mealPlan } from '../data/mealPlan.js'
import { dayKey, timeHM } from '../lib/dates.js'
import { editDay, newId, useStore } from '../lib/store.jsx'
import { Dialog } from './ui.jsx'

function MacroLine({ n }) {
  return (
    <span className="m small soft">
      {n.kcal} kcal · P {n.p} · C {n.c} · F {n.f}
    </span>
  )
}

function numberOr(v, fallback = 0) {
  const n = parseFloat(v)
  return Number.isFinite(n) && n >= 0 ? n : fallback
}

export function AddFoodDialog({ date, meal, onClose }) {
  const { state, update, notify } = useStore()
  const [tab, setTab] = useState('list')
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState(null)
  const [grams, setGrams] = useState('')
  const [custom, setCustom] = useState({ name: '', amount: '', kcal: '', p: '', c: '', f: '' })

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (q ? FOODS.filter((f) => f.name.toLowerCase().includes(q)) : FOODS).slice(0, 8)
  }, [query])

  const time = date === dayKey() ? timeHM() : mealPlan(state.profile.diet)[meal].time

  function addEntry(entry) {
    update((d) => {
      const day = editDay(d, date)
      day.foods.push({ id: newId(), meal, time, ...entry })
      if (!day.plan[meal]) day.plan[meal] = 'replaced'
    })
    notify(`Added to ${meal.toLowerCase()}`)
    onClose()
  }

  const g = numberOr(grams)
  const preview = picked && g > 0 ? nutritionFor(picked, g) : null

  return (
    <Dialog title={`Add to ${meal}`} onClose={onClose}>
      <div className="seg" role="group" aria-label="Where the food comes from">
        <button aria-pressed={tab === 'list'} onClick={() => setTab('list')}>Food list</button>
        <button aria-pressed={tab === 'custom'} onClick={() => setTab('custom')}>Enter my own</button>
      </div>

      {tab === 'list' && !picked && (
        <>
          <div className="field">
            <label htmlFor="food-search">Search foods</label>
            <div style={{ position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', left: 14, top: 15, color: 'var(--muted)' }} aria-hidden="true" />
              <input id="food-search" className="input" style={{ paddingLeft: 42 }} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. oats, paneer, rice" autoComplete="off" />
            </div>
          </div>
          <ul className="list">
            {results.map((f) => (
              <li key={f.id}>
                <button
                  className="btn-link"
                  style={{ textDecoration: 'none', color: 'var(--text)', textAlign: 'left', flex: 1, padding: 0 }}
                  onClick={() => {
                    setPicked(f)
                    setGrams(String(f.serving))
                  }}
                >
                  {f.name}
                  <span className="muted small"> · {f.unit}</span>
                </button>
                {f.est ? <span className="tag est">EST.</span> : <span className="tag">TYPICAL</span>}
              </li>
            ))}
            {!results.length && <li className="soft small">No match. Try “Enter my own”.</li>}
          </ul>
          <p className="muted small">{FOOD_SOURCE_NOTE}</p>
        </>
      )}

      {tab === 'list' && picked && (
        <div className="stack">
          <div className="between">
            <strong>{picked.name}</strong>
            <button className="btn-link" onClick={() => setPicked(null)}>Change</button>
          </div>
          <div className="field">
            <label htmlFor="grams">How much did you eat? (grams)</label>
            <input id="grams" className="input m" inputMode="decimal" value={grams} onChange={(e) => setGrams(e.target.value)} />
          </div>
          <div className="row">
            {[0.5, 1, 1.5, 2].map((x) => (
              <button key={x} className="btn" style={{ minHeight: 40, padding: '0 14px' }} onClick={() => setGrams(String(Math.round(picked.serving * x)))}>
                {x}× {picked.unit}
              </button>
            ))}
          </div>
          {preview && <MacroLine n={preview} />}
          {picked.est && <p className="small" style={{ color: 'var(--ember-soft)' }}>This food varies a lot by recipe or brand, so it is saved as an estimate.</p>}
          <button
            className="btn btn-primary btn-big"
            disabled={!preview}
            onClick={() => addEntry({ foodId: picked.id, name: picked.name, grams: g, source: 'typical', est: !!picked.est, ...preview })}
          >
            Add {g > 0 ? `${g} g` : ''}
          </button>
        </div>
      )}

      {tab === 'custom' && (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault()
            if (!custom.name.trim()) return
            addEntry({
              name: custom.name.trim(),
              amount: custom.amount.trim(),
              source: 'custom',
              kcal: Math.round(numberOr(custom.kcal)),
              p: numberOr(custom.p),
              c: numberOr(custom.c),
              f: numberOr(custom.f),
            })
          }}
        >
          <div className="field">
            <label htmlFor="c-name">Food name</label>
            <input id="c-name" className="input" required value={custom.name} onChange={(e) => setCustom({ ...custom, name: e.target.value })} placeholder="e.g. Mum’s rajma" />
          </div>
          <div className="field">
            <label htmlFor="c-amount">Amount (optional)</label>
            <input id="c-amount" className="input" value={custom.amount} onChange={(e) => setCustom({ ...custom, amount: e.target.value })} placeholder="e.g. 1 bowl" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8 }}>
            {[['kcal', 'Calories'], ['p', 'Protein g'], ['c', 'Carbs g'], ['f', 'Fat g']].map(([k, l]) => (
              <div className="field" key={k}>
                <label htmlFor={`c-${k}`}>{l}</label>
                <input id={`c-${k}`} className="input m" inputMode="decimal" value={custom[k]} onChange={(e) => setCustom({ ...custom, [k]: e.target.value })} />
              </div>
            ))}
          </div>
          <p className="muted small">Copy these from the label if there is one. Saved with a “YOURS” tag so you know where the numbers came from.</p>
          <button className="btn btn-primary btn-big" type="submit">Add food</button>
        </form>
      )}
    </Dialog>
  )
}

export function EditFoodDialog({ date, entry, onClose }) {
  const { update, notify } = useStore()
  const food = entry.foodId ? foodById(entry.foodId) : null
  const [grams, setGrams] = useState(String(entry.grams ?? ''))
  const [vals, setVals] = useState({ kcal: entry.kcal, p: entry.p, c: entry.c, f: entry.f })
  const g = numberOr(grams)
  const preview = food && g > 0 ? nutritionFor(food, g) : null

  function save() {
    update((d) => {
      const e = editDay(d, date).foods.find((x) => x.id === entry.id)
      if (!e) return
      if (food) Object.assign(e, { grams: g, ...preview })
      else Object.assign(e, { kcal: Math.round(numberOr(vals.kcal)), p: numberOr(vals.p), c: numberOr(vals.c), f: numberOr(vals.f) })
    })
    notify('Entry updated')
    onClose()
  }

  function remove() {
    update((d) => {
      const day = editDay(d, date)
      day.foods = day.foods.filter((x) => x.id !== entry.id)
    })
    notify('Entry removed')
    onClose()
  }

  return (
    <Dialog title="Edit entry" onClose={onClose}>
      <strong>{entry.name}</strong>
      {food ? (
        <>
          <div className="field">
            <label htmlFor="e-grams">Grams</label>
            <input id="e-grams" className="input m" inputMode="decimal" value={grams} onChange={(e) => setGrams(e.target.value)} />
          </div>
          {preview && <MacroLine n={preview} />}
        </>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8 }}>
          {[['kcal', 'Calories'], ['p', 'Protein g'], ['c', 'Carbs g'], ['f', 'Fat g']].map(([k, l]) => (
            <div className="field" key={k}>
              <label htmlFor={`e-${k}`}>{l}</label>
              <input id={`e-${k}`} className="input m" inputMode="decimal" value={vals[k]} onChange={(e) => setVals({ ...vals, [k]: e.target.value })} />
            </div>
          ))}
        </div>
      )}
      <div className="row">
        <button className="btn btn-light" onClick={save} disabled={food && !preview}>Save</button>
        <button className="btn" style={{ color: 'var(--danger)', borderColor: '#5a2a2a' }} onClick={remove}>Delete</button>
      </div>
    </Dialog>
  )
}
