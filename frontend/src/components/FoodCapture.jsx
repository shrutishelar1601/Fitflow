import { useEffect, useRef, useState } from 'react'
import { Camera, ImagePlus, Loader2, ScanBarcode } from 'lucide-react'
import { foodById, nutritionFor } from '../data/foods.js'
// The AI code is loaded only when it's used, so the app opens fast.
const loadAI = () => import('../lib/ai.js')
import { fromPer100 } from '../lib/foodlog.js'
import { useStore } from '../lib/store.jsx'

const round1 = (n) => Math.round(n * 10) / 10

function numberOr(v, fallback = 0) {
  const n = parseFloat(v)
  return Number.isFinite(n) && n >= 0 ? n : fallback
}

/* ------------------------------------------------------------------ */
/* Photo of a meal → editable list of foods                            */
/* ------------------------------------------------------------------ */

// Nutrition for one recognised item at the grams the user settled on.
// Foods we know use our own typical values; others scale the AI's estimate.
function photoItemNutrition(item, grams) {
  const food = item.food_id ? foodById(item.food_id) : null
  if (food) return nutritionFor(food, grams)
  const k = item.grams > 0 ? grams / item.grams : 0
  return { kcal: Math.round(item.kcal * k), p: round1(item.protein_g * k), c: round1(item.carbs_g * k), f: round1(item.fat_g * k) }
}

export function PhotoLog({ onAdd }) {
  const { state } = useStore()
  const key = state.profile.aiKey
  const [photo, setPhoto] = useState(null) // { dataUrl, base64 }
  const [hint, setHint] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null) // { note, items: [{...item, keep, g}] }

  async function choose(file) {
    if (!file) return
    setError('')
    setResult(null)
    try {
      const { photoToBase64 } = await loadAI()
      setPhoto(await photoToBase64(file))
    } catch (e) {
      setError(e.message)
    }
  }

  async function recognise() {
    setBusy(true)
    setError('')
    const { friendlyError, recognizeMeal } = await loadAI()
    try {
      const out = await recognizeMeal(key, photo.base64, hint.trim())
      if (!out.items.length) setError(out.note || 'No food found in this photo.')
      setResult({ note: out.note, items: out.items.map((i) => ({ ...i, keep: true, g: String(Math.round(i.grams)) })) })
    } catch (e) {
      setError(friendlyError(e))
    } finally {
      setBusy(false)
    }
  }

  function setItem(i, patch) {
    setResult((r) => ({ ...r, items: r.items.map((x, j) => (j === i ? { ...x, ...patch } : x)) }))
  }

  if (!key) {
    return (
      <div className="stack">
        <p className="soft">Photo logging uses Claude, Anthropic’s AI, to spot the foods on your plate and estimate the portions.</p>
        <p className="soft small">To turn it on, open <strong>Profile → Settings → AI features</strong> and paste your Anthropic API key. You can create one at console.anthropic.com (usage is billed to that account, usually a fraction of a cent per photo).</p>
      </div>
    )
  }

  const kept = result?.items.filter((i) => i.keep && numberOr(i.g) > 0) ?? []
  const total = kept.reduce((s, i) => s + photoItemNutrition(i, numberOr(i.g)).kcal, 0)

  return (
    <div className="stack">
      {!photo && (
        <>
          <p className="soft small">Take a photo from straight above, with the whole plate in view. Good light helps.</p>
          <div className="row">
            <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
              <Camera size={18} aria-hidden="true" /> Take photo
              <input type="file" accept="image/*" capture="environment" hidden onChange={(e) => choose(e.target.files?.[0])} />
            </label>
            <label className="btn" style={{ cursor: 'pointer' }}>
              <ImagePlus size={18} aria-hidden="true" /> Choose a picture
              <input type="file" accept="image/*" hidden onChange={(e) => choose(e.target.files?.[0])} />
            </label>
          </div>
        </>
      )}

      {photo && (
        <div className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap', gap: 14 }}>
          <img src={photo.dataUrl} alt="Your meal" style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 12, flex: 'none' }} />
          <div className="stack" style={{ gap: 8, flex: 1, minWidth: 0 }}>
            {!result && (
              <div className="field">
                <label htmlFor="photo-hint">Anything the photo can’t show? (optional)</label>
                <input id="photo-hint" className="input" value={hint} onChange={(e) => setHint(e.target.value)} placeholder="e.g. cooked in ghee, 2 rotis under the curry" />
              </div>
            )}
            <button className="btn-link" style={{ alignSelf: 'flex-start' }} onClick={() => { setPhoto(null); setResult(null); setError('') }}>Use a different photo</button>
          </div>
        </div>
      )}

      {photo && !result && (
        <button className="btn btn-primary btn-big" onClick={recognise} disabled={busy}>
          {busy ? <><Loader2 size={18} className="spin" aria-hidden="true" /> Looking at your meal…</> : 'Recognise foods'}
        </button>
      )}

      {error && <p className="small" role="alert" style={{ color: 'var(--danger)' }}>{error}</p>}

      {result && result.items.length > 0 && (
        <div className="stack" style={{ gap: 10 }}>
          <span className="lbl">Check and adjust — untick anything that’s wrong</span>
          <ul className="list">
            {result.items.map((it, i) => {
              const n = photoItemNutrition(it, numberOr(it.g))
              return (
                <li key={i} style={{ gap: 10 }}>
                  <label className="row" style={{ gap: 10, flex: 1, minWidth: 0, flexWrap: 'nowrap' }}>
                    <input type="checkbox" checked={it.keep} onChange={(e) => setItem(i, { keep: e.target.checked })} />
                    <span style={{ minWidth: 0 }}>
                      {it.name}
                      <span className="m muted small"> · ~{n.kcal} kcal{it.confidence === 'low' ? ' · unsure' : ''}</span>
                    </span>
                  </label>
                  <input aria-label={`Grams of ${it.name}`} className="input m" style={{ width: 84, minHeight: 40 }} inputMode="decimal" value={it.g} onChange={(e) => setItem(i, { g: e.target.value })} />
                  <span className="m small muted">g</span>
                </li>
              )
            })}
          </ul>
          {result.note && <p className="muted small">{result.note}</p>}
          <button
            className="btn btn-primary btn-big"
            disabled={!kept.length}
            onClick={() =>
              onAdd(
                kept.map((it) => {
                  const g = numberOr(it.g)
                  const food = it.food_id ? foodById(it.food_id) : null
                  return { name: it.name, grams: g, ...(food ? { foodId: food.id } : {}), source: 'photo', est: true, ...photoItemNutrition(it, g) }
                }),
              )
            }
          >
            Add {kept.length} {kept.length === 1 ? 'item' : 'items'} · ~{total} kcal
          </button>
          <p className="muted small">Photo amounts are estimates, so they’re saved with a “PHOTO · EST.” tag. You can edit any of them afterwards.</p>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Barcode → product label values                                      */
/* ------------------------------------------------------------------ */

async function lookupBarcode(code) {
  const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,brands,nutriments,serving_quantity`)
  if (res.status === 404) return null
  if (!res.ok) throw new Error('The product database didn’t answer. Try again in a moment.')
  const data = await res.json()
  if (data.status !== 1 || !data.product) return null
  const p = data.product
  const n = p.nutriments ?? {}
  const kcal = n['energy-kcal_100g'] ?? (n.energy_100g ? n.energy_100g / 4.184 : null)
  if (kcal == null) return { name: p.product_name || 'Unnamed product', missing: true }
  return {
    name: [p.product_name || 'Unnamed product', p.brands?.split(',')[0]].filter(Boolean).join(' · '),
    serving: Number(p.serving_quantity) > 0 ? Math.round(Number(p.serving_quantity)) : 100,
    per100: { kcal: Number(kcal), p: Number(n.proteins_100g ?? 0), c: Number(n.carbohydrates_100g ?? 0), f: Number(n.fat_100g ?? 0) },
  }
}


const canScan = typeof window !== 'undefined' && 'BarcodeDetector' in window && !!navigator.mediaDevices?.getUserMedia

function CameraScanner({ onCode, onStop }) {
  const video = useRef(null)
  const latest = useRef(onCode)
  const [error, setError] = useState('')
  useEffect(() => { latest.current = onCode })

  useEffect(() => {
    let stream
    let timer
    let stopped = false
    const detector = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] })
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment' } })
      .then((s) => {
        if (stopped) return s.getTracks().forEach((t) => t.stop())
        stream = s
        video.current.srcObject = s
        video.current.play()
        timer = setInterval(async () => {
          try {
            const found = await detector.detect(video.current)
            if (found[0]?.rawValue && !stopped) {
              stopped = true
              latest.current(found[0].rawValue)
            }
          } catch {
            /* frame not ready yet */
          }
        }, 300)
      })
      .catch(() => setError('Camera not available. Allow camera access, or type the number instead.'))
    return () => {
      stopped = true
      clearInterval(timer)
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [])

  return (
    <div className="stack" style={{ gap: 8 }}>
      {error ? <p className="small" style={{ color: 'var(--danger)' }}>{error}</p> : <video ref={video} muted playsInline style={{ width: '100%', borderRadius: 12, background: '#000', maxHeight: 260, objectFit: 'cover' }} />}
      <button className="btn-link" style={{ alignSelf: 'flex-start' }} onClick={onStop}>Stop camera</button>
    </div>
  )
}

export function BarcodeLog({ onAdd }) {
  const [code, setCode] = useState('')
  const [scanning, setScanning] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [product, setProduct] = useState(null)
  const [grams, setGrams] = useState('')

  async function find(value) {
    const clean = String(value).replace(/\D/g, '')
    if (clean.length < 8) return setError('Barcodes are 8 to 13 digits long.')
    setScanning(false)
    setCode(clean)
    setBusy(true)
    setError('')
    try {
      const p = await lookupBarcode(clean)
      if (!p) setError('Not found in the database. Use “Enter my own” and copy the label.')
      else if (p.missing) setError(`Found “${p.name}”, but it has no nutrition values yet. Use “Enter my own”.`)
      else {
        setProduct(p)
        setGrams(String(p.serving))
      }
    } catch (e) {
      setError(e.message === 'Failed to fetch' ? 'No internet connection.' : e.message)
    } finally {
      setBusy(false)
    }
  }

  const g = numberOr(grams)
  const preview = product && g > 0 ? fromPer100(product.per100, g) : null

  if (product) {
    return (
      <div className="stack">
        <div className="between">
          <strong>{product.name}</strong>
          <button className="btn-link" onClick={() => setProduct(null)}>Scan another</button>
        </div>
        <span className="m small soft">Per 100 g: {Math.round(product.per100.kcal)} kcal · P {round1(product.per100.p)} · C {round1(product.per100.c)} · F {round1(product.per100.f)}</span>
        <div className="field">
          <label htmlFor="bc-grams">How much did you eat? (grams)</label>
          <input id="bc-grams" className="input m" inputMode="decimal" value={grams} onChange={(e) => setGrams(e.target.value)} />
        </div>
        {preview && <span className="m small soft">{preview.kcal} kcal · P {preview.p} · C {preview.c} · F {preview.f}</span>}
        <button className="btn btn-primary btn-big" disabled={!preview} onClick={() => onAdd([{ name: product.name, grams: g, barcode: code, per100: product.per100, source: 'label', ...preview }])}>
          Add {g > 0 ? `${g} g` : ''}
        </button>
        <p className="muted small">From Open Food Facts, a free database filled in by volunteers. Glance at the pack to make sure the numbers match.</p>
      </div>
    )
  }

  return (
    <div className="stack">
      {scanning ? (
        <CameraScanner onCode={find} onStop={() => setScanning(false)} />
      ) : (
        canScan && (
          <button className="btn btn-primary" onClick={() => setScanning(true)}>
            <ScanBarcode size={18} aria-hidden="true" /> Scan with camera
          </button>
        )
      )}
      <form className="row" style={{ alignItems: 'flex-end', flexWrap: 'nowrap' }} onSubmit={(e) => { e.preventDefault(); find(code) }}>
        <div className="field" style={{ flex: 1 }}>
          <label htmlFor="bc-code">{canScan ? 'Or type the number under the barcode' : 'Type the number under the barcode'}</label>
          <input id="bc-code" className="input m" inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. 8901058851427" />
        </div>
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Looking…' : 'Look up'}</button>
      </form>
      {!canScan && <p className="muted small">This browser can’t read barcodes with the camera (Chrome on Android can). Typing the number works everywhere.</p>}
      {error && <p className="small" role="alert" style={{ color: 'var(--danger)' }}>{error}</p>}
    </div>
  )
}
