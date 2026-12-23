// Small helper for talking to the FitFlow server.
// During development Vite forwards /api to the server on port 8000.
// When the app is published, set VITE_API_URL to the server's address.

const BASE = import.meta.env.VITE_API_URL ?? ''

export class ApiError extends Error {
  constructor(status, message, detail) {
    super(message)
    this.status = status // 0 = the server couldn't be reached
    this.detail = detail
  }
}

const OFFLINE = 'Can’t reach the FitFlow server. Check your internet, or that the server is running.'

// Turn FastAPI's validation errors into one plain sentence.
function validationMessage(errors) {
  const field = errors[0]?.loc?.at(-1)
  if (field === 'email') return 'That email address doesn’t look right.'
  if (field === 'password') return 'Passwords need at least 8 characters.'
  if (field === 'name') return 'Name is too long.'
  return 'Please check the details and try again.'
}

export async function api(path, { method = 'GET', token, body } = {}) {
  let res
  try {
    res = await fetch(BASE + path, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, OFFLINE)
  }
  if (res.status === 204) return null
  let json = null
  try {
    json = await res.json()
  } catch {
    /* not JSON (e.g. the dev proxy couldn't reach the server) */
  }
  if (!res.ok) {
    if (!json && res.status >= 500) throw new ApiError(0, OFFLINE)
    const d = json?.detail
    const msg = Array.isArray(d) ? validationMessage(d) : typeof d === 'string' ? d : d?.message
    throw new ApiError(res.status, msg || `Something went wrong (${res.status}).`, d)
  }
  return json
}
