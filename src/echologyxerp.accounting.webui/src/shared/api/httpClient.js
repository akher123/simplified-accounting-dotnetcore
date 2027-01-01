import { toDateOnly } from '@/shared/lib/date'
import { ApiError } from './ApiError'

const BASE_PATH = '/api/accounting'

const STATUS_MESSAGES = {
  401: 'Your session has expired. Please sign in again.',
  403: 'You do not have permission to do this.',
  404: 'The requested item was not found.',
}

let getToken = () => null
let handleUnauthorized = () => {}

/** Lets the auth layer plug in without this module depending on it. Call with no argument to reset. */
export function configureHttpClient({ tokenProvider, onUnauthorized } = {}) {
  getToken = tokenProvider ?? (() => null)
  handleUnauthorized = onUnauthorized ?? (() => {})
}

function buildUrl(path, params) {
  const url = new URL(`${BASE_PATH}${path}`, window.location.origin)

  for (const [key, value] of Object.entries(params ?? {})) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item === undefined || item === null || item === '') continue
      url.searchParams.append(key, item instanceof Date ? toDateOnly(item) : item)
    }
  }

  return url
}

// JSON.stringify would turn a Date into a UTC timestamp, which is the previous day east of Greenwich.
function keepLocalDates(key, value) {
  return this[key] instanceof Date ? toDateOnly(this[key]) : value
}

/** Returns null for an empty body and undefined for a body that is not JSON. */
async function readJson(response) {
  const text = await response.text()
  if (!text) return null

  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

// The API joins validation messages with <br>.
function splitMessages(errorMessage) {
  return (errorMessage ?? '')
    .split(/<br\s*\/?>/i)
    .map((message) => message.trim())
    .filter(Boolean)
}

async function toApiError(response) {
  const payload = await readJson(response)
  let messages = splitMessages(payload?.errorMessage)

  if (messages.length === 0) {
    const fallback = response.status >= 500 ? 'The server could not complete the request.' : 'The request failed.'
    messages = [STATUS_MESSAGES[response.status] ?? payload?.title ?? fallback]
  }

  return new ApiError(response.status, messages)
}

async function send(method, path, { params, body, signal, auth = true, accept = 'application/json' } = {}) {
  const headers = { Accept: accept }
  const token = auth ? getToken() : null
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  let response
  try {
    response = await fetch(buildUrl(path, params), {
      method,
      headers,
      signal,
      body: body === undefined ? undefined : JSON.stringify(body, keepLocalDates),
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError(0, ['Cannot reach the server. Check your connection and try again.'], { cause: error })
  }

  if (!response.ok) {
    // Only a rejected token ends the session; a failed login also returns 401.
    if (response.status === 401 && token) handleUnauthorized()
    throw await toApiError(response)
  }

  return response
}

/** Returns the API's ResponseMessage envelope, or an empty object when there is no body. */
async function requestEnvelope(method, path, options) {
  const response = await send(method, path, options)
  const payload = await readJson(response)

  if (payload === null) return {}
  if (payload === undefined) {
    throw new ApiError(response.status, ['The server returned an unexpected response.'])
  }
  if (payload.isError) {
    throw new ApiError(response.status, splitMessages(payload.errorMessage))
  }

  return payload
}

async function requestResult(method, path, options) {
  const envelope = await requestEnvelope(method, path, options)
  return envelope.result
}

function readFileName(contentDisposition) {
  if (!contentDisposition) return null

  const encoded = /filename\*=UTF-8''([^;]+)/i.exec(contentDisposition)
  if (encoded) return decodeURIComponent(encoded[1])

  const plain = /filename="?([^";]+)"?/i.exec(contentDisposition)
  return plain ? plain[1].trim() : null
}

export const httpClient = {
  get: (path, options) => requestResult('GET', path, options),
  post: (path, body, options) => requestResult('POST', path, { ...options, body }),
  put: (path, body, options) => requestResult('PUT', path, { ...options, body }),
  delete: (path, options) => requestResult('DELETE', path, options),

  /** For list endpoints. `total` is 0 where the API does not report one. */
  async getList(path, options) {
    const envelope = await requestEnvelope('GET', path, options)
    return { items: envelope.result ?? [], total: envelope.total ?? 0 }
  },

  /** For file endpoints such as reports. Errors still arrive as ApiError. */
  async download(path, options) {
    const response = await send('GET', path, { ...options, accept: '*/*' })
    return {
      blob: await response.blob(),
      fileName: readFileName(response.headers.get('Content-Disposition')),
    }
  },
}
