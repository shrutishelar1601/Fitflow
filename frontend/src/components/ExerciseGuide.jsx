import { GUIDES } from '../data/exerciseFigures.js'
import ExerciseFigure from './ExerciseFigure.jsx'
import { Dialog } from './ui.jsx'

export function GuideBody({ ex }) {
  const guide = GUIDES[ex.id]
  return (
    <div className="stack" style={{ gap: 14 }}>
      <div className="card" style={{ padding: 12, background: 'var(--bg)' }}>
        <ExerciseFigure id={ex.id} name={ex.name} controls height={200} />
      </div>
      <div className="row" style={{ gap: 6 }}>
        {ex.muscles.map((m) => <span key={m} className="tag">{m.toUpperCase()}</span>)}
        <span className="tag">{ex.sets}×{ex.reps}{ex.unit === 's' ? 's' : ''}</span>
      </div>
      {guide && (
        <>
          <ol style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8, lineHeight: 1.5 }}>
            {guide.steps.map((s) => <li key={s}>{s}</li>)}
          </ol>
          <div className="card ember" style={{ padding: 14, gap: 4 }}>
            <span className="lbl" style={{ color: 'var(--ember-soft)' }}>Avoid</span>
            <span className="small" style={{ lineHeight: 1.5 }}>{guide.avoid}</span>
          </div>
        </>
      )}
      <p className="muted small">Stop if you feel sharp pain. If you have an injury, ask a physio or trainer to check your form.</p>
    </div>
  )
}

export default function ExerciseGuide({ ex, onClose }) {
  return (
    <Dialog title={ex.name} onClose={onClose}>
      <GuideBody ex={ex} />
    </Dialog>
  )
}
