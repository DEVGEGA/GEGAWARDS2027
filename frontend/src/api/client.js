import { API_BASE } from '../lib/config.js'
import { ApiError } from './errors.js'

const TIMEOUT_MS = 15000

// Laravel puts a CSRF token in a cookie; fetch must send it back as a header.
// (Assumed. Confirm at the backend steps.)
function xsrfToken() {
  const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/)
  return match ? decodeURIComponent(match[1]) : null
}

async function realRequest(method, path, body) {
  const headers = { Accept: 'application/json' }
  const options = { method, headers, credentials: 'same-origin' }

  if (body instanceof FormData) {
    options.body = body
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(body)
  }
  if (method !== 'GET') {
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

async function request(method, path, body) {
    if (import.meta.env.VITE_USE_MOCKS === 'true') {
    const { mockRequest } = await import('./mock/router.js')
    return mockRequest(method, path, body)
  }
  return realRequest(method, path, body)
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