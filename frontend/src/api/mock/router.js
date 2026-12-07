import { ApiError } from '../errors.js'
import { getDemoState } from './demo.js'
import { CATEGORIES, HONOURS, NEWS, PHASES } from './fixtures.js'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// A failure can be forced from the address (?fail=429) or the demo panel.
function failMode() {
  return new URLSearchParams(window.location.search).get('fail') || getDemoState().fail
}

export async function mockRequest(method, path) {
  await wait(250 + Math.random() * 250)

  const fail = failMode()
  if (fail === 'offline') throw new ApiError(0, 'network')
  if (/^[1-5]\d\d$/.test(fail)) throw new ApiError(Number(fail), 'Mock failure')

  if (method === 'GET' && path === '/phases') {
    const { phases } = getDemoState()
    return { data: PHASES.map((phase) => ({ ...phase, state: phases[phase.key] })) }
  }
  if (method === 'GET' && path === '/categories') return { data: CATEGORIES }
  if (method === 'GET' && path === '/honours') return { data: HONOURS }
  if (method === 'GET' && path === '/news') return { data: getDemoState().news ? NEWS : [] }

  throw new ApiError(501, 'This endpoint is not mocked yet.')
}