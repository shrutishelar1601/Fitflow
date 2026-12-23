import { useState } from 'react'
import { CHECKIN_QUESTIONS, readiness } from '../lib/logic.js'
import { dayKey } from '../lib/dates.js'
import { editDay, useStore } from '../lib/store.jsx'
import { Segmented } from './ui.jsx'

// Three taps in the morning; today's session adapts to the answers.
export default function CheckIn({ onDone }) {
  const { state, update, notify } = useStore()
  const existing = state.days[dayKey()]?.checkin
  const [answers, setAnswers] = useState(existing ?? { sleep: 2, sore: 1, energy: 2 })
  const ready = readiness(answers)

  function save() {
    update((d) => {
      editDay(d, dayKey()).checkin = answers
    })
    notify('Check-in saved — today’s plan updated')
    onDone?.()
  }

  return (
    <div className="stack" style={{ gap: 18 }}>
      {CHECKIN_QUESTIONS.map((q) => (
        <Segmented
          key={q.key}
          label={q.label}
          options={q.options}
          value={answers[q.key]}
          onChange={(v) => setAnswers({ ...answers, [q.key]: v })}
        />
      ))}
      <section aria-live="polite" className={`card ${ready.tone}`} style={{ gap: 6, padding: 18 }}>
        <span className="lbl" style={{ color: `var(--${ready.tone === 'ember' ? 'ember-soft' : ready.tone})` }}>Today’s plan</span>
        <span className="x" style={{ fontSize: 20, lineHeight: 1.1 }}>{ready.title}</span>
        <span className="soft small">{ready.body}</span>
      </section>
      <button className="btn btn-light btn-big" onClick={save}>
        Use this plan
      </button>
    </div>
  )
}
