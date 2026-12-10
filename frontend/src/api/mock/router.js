import { extraRoutes } from './extra.js'
import { ApiError } from '../errors.js'
import { getDemoState } from './demo.js'
import { CATEGORIES, HONOURS, NEWS, PHASES } from './fixtures.js'
import { castVote, getBallot, getSummary, isVerified, verifyVoter } from './voting.js'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// Demo memory. It resets when the page reloads.
let codeAttemptsLeft = 3
const nominatedCategories = new Set()

const REFERENCE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
function makeReference() {
  let suffix = ''
  for (let index = 0; index < 5; index += 1) {
    suffix += REFERENCE_CHARS[Math.floor(Math.random() * REFERENCE_CHARS.length)]
  }
  return `GEGA-27-${suffix}`
}

// A failure can be forced from the address (?fail=429) or the demo panel.
function failMode() {
  return new URLSearchParams(window.location.search).get('fail') || getDemoState().fail
}

export async function mockRequest(method, path, body) {
  await wait(250 + Math.random() * 250)

  const fail = failMode()
  if (fail === 'offline') throw new ApiError(0, 'network')
  if (/^[1-5]\d\d$/.test(fail)) throw new ApiError(Number(fail), 'Mock failure')
  // Failures that hit only the cast-vote call, to replay 409 and expiry.
  if (fail === 'vote409' && method === 'POST' && path === '/votes') throw new ApiError(409, 'already_voted')
  if (fail === 'vote401' && method === 'POST' && path === '/votes') throw new ApiError(401, 'unauthenticated')

  if (method === 'GET' && path === '/phases') {
    const { phases } = getDemoState()
    return { data: PHASES.map((phase) => ({ ...phase, state: phases[phase.key] })) }
  }
  const extra = extraRoutes(method, path, body)
  if (extra) return extra

  if (method === 'GET' && path === '/categories') return { data: CATEGORIES }
  if (method === 'GET' && path === '/honours') return { data: HONOURS }
  if (method === 'GET' && path === '/news') return { data: getDemoState().news ? NEWS : [] }

  // Demo codes: 123456 works, 000000 is expired, three wrong codes lock out.
  if (method === 'POST' && path === '/verify/request') {
    codeAttemptsLeft = 3
    return { data: { cooldown_seconds: 60 } }
  }
  if (method === 'POST' && path === '/verify/confirm') {
    if (body?.code === '000000') throw new ApiError(422, 'code_expired')
    if (body?.code === '123456') {
      verifyVoter()
      return { data: { verified: true } }
    }
    codeAttemptsLeft -= 1
    if (codeAttemptsLeft <= 0) throw new ApiError(429, 'too_many_attempts')
    throw new ApiError(422, 'code_invalid', { attempts_left: codeAttemptsLeft })
  }

  if (method === 'POST' && path === '/nominations') {
    if (getDemoState().phases.nominations !== 'open') throw new ApiError(403, 'window_closed')
    const categoryId = body?.get('category_id')
    if (!categoryId || !body?.get('nominee_name')) throw new ApiError(422, 'invalid')
    if (nominatedCategories.has(categoryId)) throw new ApiError(409, 'already_nominated')
    nominatedCategories.add(categoryId)
    return { data: { reference: makeReference() } }
  }

  if (method === 'GET' && path === '/ballot') {
    if (!isVerified()) throw new ApiError(401, 'unauthenticated')
    return { data: { categories: getBallot() } }
  }
  if (method === 'POST' && path === '/votes') {
    if (!isVerified()) throw new ApiError(401, 'unauthenticated')
    if (getDemoState().phases.voting !== 'open') throw new ApiError(403, 'voting_closed')
    return { data: castVote(body?.category_id, body?.candidate_id) }
  }
  if (method === 'GET' && path === '/ballot/summary') {
    if (!isVerified()) throw new ApiError(401, 'unauthenticated')
    return { data: getSummary() }
  }

  throw new ApiError(501, 'This endpoint is not mocked yet.')
}