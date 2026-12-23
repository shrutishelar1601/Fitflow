// Talking to Claude (Anthropic's AI) straight from the browser.
//
// There is no FitFlow server yet, so the user pastes their own Anthropic
// API key in Settings. It is kept only in this browser (localStorage) and is
// sent only to Anthropic. When the Python backend exists, these calls should
// move there so the key never sits in the browser.

import Anthropic from '@anthropic-ai/sdk'
import { betaJSONSchemaOutputFormat } from '@anthropic-ai/sdk/helpers/beta/json-schema'
import { FOODS } from '../data/foods.js'

const MODEL = 'claude-opus-5-5'

// If a request is declined by a safety check, the API retries it on a
// suitable model instead of failing.
const FALLBACK = { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' }

function client(apiKey) {
  return new Anthropic({ apiKey, dangerouslyAllowBrowser: true })
}

// Turn SDK errors into sentences a person can act on.
export function friendlyError(err) {
  if (err instanceof Anthropic.AuthenticationError) return 'That API key was not accepted. Check it in Settings.'
  if (err instanceof Anthropic.PermissionDeniedError) return 'This key is not allowed to use that model.'
  if (err instanceof Anthropic.RateLimitError) return 'Too many requests right now. Wait a minute and try again.'
  if (err instanceof Anthropic.BadRequestError) return 'The request was rejected. Try a smaller or clearer photo.'
  if (err instanceof Anthropic.APIConnectionError) return 'Could not reach Anthropic. Check your internet connection.'
  if (err instanceof Anthropic.APIError) return `Anthropic returned an error (${err.status ?? 'unknown'}). Try again shortly.`
  return err?.message || 'Something went wrong.'
}

/* ------------------------------------------------------------------ */
/* Photo → foods                                                       */
/* ------------------------------------------------------------------ */

// Shrink a photo before sending: faster, cheaper, and plenty of detail.
export async function photoToBase64(file, maxSide = 1280) {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image()
      i.onload = () => resolve(i)
      i.onerror = () => reject(new Error('That file could not be opened as a picture.'))
      i.src = url
    })
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(img.width * scale)
    canvas.height = Math.round(img.height * scale)
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85)
    return { dataUrl, base64: dataUrl.split(',')[1] }
  } finally {
    URL.revokeObjectURL(url)
  }
}

const MEAL_SCHEMA = {
  type: 'object',
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Short everyday name, e.g. "Steamed white rice"' },
          food_id: { type: 'string', description: 'Matching id from the FitFlow food list, or "" if none fits' },
          grams: { type: 'number', description: 'Estimated edible weight in grams' },
          kcal: { type: 'number' },
          protein_g: { type: 'number' },
          carbs_g: { type: 'number' },
          fat_g: { type: 'number' },
          confidence: { type: 'string', enum: ['low', 'medium', 'high'] },
        },
        required: ['name', 'food_id', 'grams', 'kcal', 'protein_g', 'carbs_g', 'fat_g', 'confidence'],
        additionalProperties: false,
      },
    },
    note: { type: 'string', description: 'One short sentence about anything uncertain (hidden oil, sauce, portion)' },
  },
  required: ['items', 'note'],
  additionalProperties: false,
}

const FOOD_LIST = FOODS.map((f) => `${f.id}: ${f.name}`).join('\n')

export async function recognizeMeal(apiKey, base64, hint = '') {
  const msg = await client(apiKey).beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    ...FALLBACK,
    output_config: { effort: 'medium', format: betaJSONSchemaOutputFormat(MEAL_SCHEMA) },
    system:
      'You estimate what is on a plate from a photo for a food diary. List each distinct food you can see with a realistic edible weight in grams and its nutrition for that weight. ' +
      'Use the plate, cutlery and hands for scale. Include likely cooking oil or butter as its own item when a dish is clearly fried or glossy. ' +
      'If the photo shows no food, return an empty items list and say so in the note. ' +
      'When a food matches one in this list, put its id in food_id; otherwise use "".\n\nFood list:\n' + FOOD_LIST,
    messages: [
      {
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: base64 } },
          { type: 'text', text: hint ? `What is in this meal? The person adds: ${hint}` : 'What is in this meal?' },
        ],
      },
    ],
  })
  if (msg.stop_reason === 'refusal') throw new Error('The AI could not help with this photo. Try another one.')
  if (msg.stop_reason === 'max_tokens' || !msg.parsed_output) throw new Error('The answer came back incomplete. Try again.')
  return msg.parsed_output
}

/* ------------------------------------------------------------------ */
/* Coach chat                                                          */
/* ------------------------------------------------------------------ */

const COACH_SYSTEM =
  'You are the coach inside FitFlow, a personal training and nutrition log. You talk with one person about their own data, which is included below each time. ' +
  'Be warm, plain-spoken and specific: point to their actual numbers. Keep answers short (under about 150 words) unless they ask for detail, and use simple words because they are new to fitness. ' +
  'Suggest at most one or two concrete next steps. You are not a doctor: for pain, injury, illness, eating-disorder signs or medication questions, say so kindly and suggest a professional. ' +
  'Never invent data that is not in the summary; if something is missing, say what they could log.'

// history: [{ role: 'user' | 'assistant', content: string }]
// onText(textSoFar) is called while the reply streams in.
export async function askCoach(apiKey, summary, history, onText) {
  const messages = [
    { role: 'user', content: `Here is my FitFlow data right now:\n\n${summary}` },
    { role: 'assistant', content: 'Thanks, I have your data. What would you like to talk about?' },
    ...history,
  ]
  const stream = client(apiKey).beta.messages.stream({
    model: MODEL,
    max_tokens: 64000,
    ...FALLBACK,
    output_config: { effort: 'low' },
    system: COACH_SYSTEM,
    messages,
  })
  let text = ''
  stream.on('text', (delta) => {
    text += delta
    onText(text)
  })
  const final = await stream.finalMessage()
  if (final.stop_reason === 'refusal') throw new Error('The coach can’t help with that one. Try asking another way.')
  const full = final.content.filter((b) => b.type === 'text').map((b) => b.text).join('')
  return full || text
}
