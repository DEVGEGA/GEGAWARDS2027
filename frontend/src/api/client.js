import { API_BASE } from '../lib/config.js'
import { ApiError } from './errors.js'

const TIMEOUT_MS = 15000

// Laravel puts a CSRF token in a cookie; fetch must send it back as a header.
function xsrfToken() {
  const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/)
  return match ? decodeURIComponent(match[1]) : null
}

// The public read-only endpoints set no cookies, so the first write fetches them here.
let csrfPending = null
function fetchCsrf() {
  csrfPending ??= fetch(`${API_BASE}/csrf`, { credentials: 'same-origin', headers: { Accept: 'application/json' } })
    .catch(() => {})
    .finally(() => {
      csrfPending = null
    })
  return csrfPending
}

async function ensureCsrf() {
  if (!xsrfToken()) await fetchCsrf()
}

async function realRequest(method, path, body, retried = false) {
  const headers = { Accept: 'application/json' }
  const options = { method, headers, credentials: 'same-origin' }

  if (body instanceof FormData) {
    options.body = body
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(body)
  }
  if (method !== 'GET') {
    await ensureCsrf()
    const token = xsrfToken()
    if (token) headers['X-XSRF-TOKEN'] = token
  }

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  options.signal = controller.signal

  let response
  try {
    response = await fetch(`${API_BASE}${path}`, options)
  } catch {
    throw new ApiError(0, 'network')
  } finally {
    clearTimeout(timer)
  }

  // 419 means the session or token expired. Get a fresh one and try once more.
  if (response.status === 419 && method !== 'GET' && !retried) {
    await fetchCsrf()
    return realRequest(method, path, body, true)
  }

  let payload = null
  try {
    payload = await response.json()
  } catch {
    // empty or non-JSON body
  }
  if (!response.ok) {
    throw new ApiError(response.status, payload?.message ?? '', payload?.errors ?? {})
  }
  return payload
}

// Several components ask for the same public data. Share one request between them.
// null = never shared (ballots, anything personal). 0 = shared only while in flight.
function shareMs(path) {
  if (path === '/phases') return 0
  if (['/categories', '/honours', '/nominees', '/results', '/channels'].includes(path)) return 30000
  if (path === '/news' || path.startsWith('/news/')) return 30000
  return null
}

const shared = new Map()

async function request(method, path, body) {
  if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const { mockRequest } = await import('./mock/router.js')
    return mockRequest(method, path, body)
  }
  const ttl = method === 'GET' ? shareMs(path) : null
  if (ttl === null) return realRequest(method, path, body)

  const hit = shared.get(path)
  if (hit && (hit.pending || Date.now() - hit.at < ttl)) return hit.promise

  const entry = { promise: realRequest(method, path, body), at: Date.now(), pending: true }
  shared.set(path, entry)
  entry.promise.then(
    () => {
      entry.pending = false
    },
    () => {
      if (shared.get(path) === entry) shared.delete(path)
    },
  )
  return entry.promise
}

// Every screen reads and writes through here. This list is the API contract
// (FS.2); the backend must match it exactly.
export const api = {
  getPhases: () => request('GET', '/phases'),
  getCategories: () => request('GET', '/categories'),
  getHonours: () => request('GET', '/honours'),
  getContent: (slug) => request('GET', `/content/${encodeURIComponent(slug)}`),
  getNews: () => request('GET', '/news'),
  getNewsArticle: (slug) => request('GET', `/news/${encodeURIComponent(slug)}`),
  getNominees: () => request('GET', '/nominees'),
  getResults: () => request('GET', '/results'),
  requestVerification: (payload) => request('POST', '/verify/request', payload),
  confirmVerification: (payload) => request('POST', '/verify/confirm', payload),
  submitNomination: (formData) => request('POST', '/nominations', formData),
  getBallot: () => request('GET', '/ballot'),
  castVote: (payload) => request('POST', '/votes', payload),
  getBallotSummary: () => request('GET', '/ballot/summary'),
  sendContact: (payload) => request('POST', '/contact', payload),
}