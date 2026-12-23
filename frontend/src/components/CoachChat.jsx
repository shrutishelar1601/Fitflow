import { useEffect, useRef, useState } from 'react'
import { Loader2, Send } from 'lucide-react'
import { dayKey } from '../lib/dates.js'
import { useStore } from '../lib/store.jsx'
import { coachSummary } from '../lib/summary.js'
import { Dialog } from './ui.jsx'

const loadAI = () => import('../lib/ai.js')

const STARTERS = [
  'How did my week go?',
  'What should I eat for dinner to hit my protein?',
  'Why am I not getting stronger on my lifts?',
  'I slept badly. Should I still train today?',
]

const KEEP = 30 // messages remembered between visits

export default function CoachChat({ onClose }) {
  const { state, update } = useStore()
  const key = state.profile.aiKey
  const history = state.coachChat ?? []
  const [text, setText] = useState('')
  const [reply, setReply] = useState(null) // streaming text
  const [error, setError] = useState('')
  const list = useRef(null)

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight })
  }, [history.length, reply])

  async function send(question) {
    const q = question.trim()
    if (!q || reply !== null) return
    setText('')
    setError('')
    const next = [...history, { role: 'user', content: q }]
    update((d) => { d.coachChat = next.slice(-KEEP) })
    setReply('')
    const { askCoach, friendlyError } = await loadAI()
    try {
      // Send only the recent part of the chat; the data summary is fresh each time.
      const answer = await askCoach(key, coachSummary(state, dayKey()), next.slice(-12), setReply)
      update((d) => { d.coachChat = [...next, { role: 'assistant', content: answer }].slice(-KEEP) })
    } catch (e) {
      setError(friendlyError(e))
      update((d) => { d.coachChat = history })
      setText(q)
    } finally {
      setReply(null)
    }
  }

  return (
    <Dialog title="Ask the coach" onClose={onClose}>
      {!key ? (
        <div className="stack">
          <p className="soft">The coach uses Claude, Anthropic’s AI, and looks at your own logs before answering.</p>
          <p className="soft small">To turn it on, open <strong>Profile → Settings → AI features</strong> and paste your Anthropic API key (from console.anthropic.com).</p>
        </div>
      ) : (
        <>
          <div className="chat" ref={list} aria-live="polite">
            {history.length === 0 && reply === null && (
              <p className="soft small">Ask anything about your training, food, sleep or recovery. The coach sees a summary of your last 7 days (numbers only, never your name or photos).</p>
            )}
            {history.map((m, i) => (
              <div key={i} className={`bubble ${m.role === 'user' ? 'me' : 'coach'}`}>{m.content}</div>
            ))}
            {reply !== null && (
              <div className="bubble coach">
                {reply || <span className="row" style={{ gap: 8 }}><Loader2 size={16} className="spin" aria-hidden="true" /> Looking at your logs…</span>}
              </div>
            )}
          </div>

          {history.length === 0 && reply === null && (
            <div className="row" style={{ gap: 8 }}>
              {STARTERS.map((s) => (
                <button key={s} className="btn" style={{ minHeight: 38, fontSize: 14 }} onClick={() => send(s)}>{s}</button>
              ))}
            </div>
          )}

          {error && <p className="small" role="alert" style={{ color: 'var(--danger)' }}>{error}</p>}

          <form className="row" style={{ flexWrap: 'nowrap' }} onSubmit={(e) => { e.preventDefault(); send(text) }}>
            <label htmlFor="coach-q" className="sr-only">Your question</label>
            <input id="coach-q" className="input" style={{ flex: 1 }} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a question" autoComplete="off" />
            <button className="btn btn-primary" type="submit" aria-label="Send" disabled={!text.trim() || reply !== null}><Send size={18} /></button>
          </form>
          <div className="between">
            <span className="muted small">Advice, not medical care. For pain or injury, see a professional.</span>
            {history.length > 0 && <button className="btn-link small" onClick={() => update((d) => { d.coachChat = [] })}>Clear chat</button>}
          </div>
        </>
      )}
    </Dialog>
  )
}
