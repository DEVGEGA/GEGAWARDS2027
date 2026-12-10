import { bumpDemoVersion } from '../../lib/demoBus.js'
import { ApiError } from '../errors.js'
import { CATEGORIES } from './fixtures.js'

// Demo only. Votes and the order of finalists survive a reload (localStorage);
// being signed in lasts for the tab (sessionStorage).
const STORE_KEY = 'gega-demo-voter-v1'
const SESSION_KEY = 'gega-demo-session-v1'
const CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

const emptyStore = () => ({ votes: {}, orders: {}, reference: null, recorded_at: null })

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY))
    if (saved && saved.votes) return saved
  } catch {
    // unreadable: start fresh
  }
  return emptyStore()
}

let store = load()
let signedIn = false

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store))
  } catch {
    // private mode: demo votes will not survive a reload
  }
}

function randomChars(length) {
  let out = ''
  for (let index = 0; index < length; index += 1) {
    out += CHARS[Math.floor(Math.random() * CHARS.length)]
  }
  return out
}

function finalistsFor(categoryId) {
  return ['A', 'B', 'C'].map((letter, index) => ({
    id: categoryId * 10 + index + 1,
    name: `Finalist ${letter}`,
    role: 'Role',
    organisation: 'Organisation',
    citation: 'One-line citation.',
  }))
}

// Each voter gets their own random order, kept the same for the whole ballot.
function orderFor(categoryId) {
  if (!store.orders[categoryId]) {
    const ids = finalistsFor(categoryId).map((finalist) => finalist.id)
    for (let index = ids.length - 1; index > 0; index -= 1) {
      const other = Math.floor(Math.random() * (index + 1))
      ;[ids[index], ids[other]] = [ids[other], ids[index]]
    }
    store.orders[categoryId] = ids
    save()
  }
  return store.orders[categoryId]
}

export function isVerified() {
  if (signedIn) return true
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1'
  } catch {
    return false
  }
}

export function verifyVoter() {
  signedIn = true
  try {
    sessionStorage.setItem(SESSION_KEY, '1')
  } catch {
    // the in-memory flag still works
  }
  if (!store.reference) {
    store.reference = `GEGA-V-27-${randomChars(6)}`
    save()
  }
}

export function getBallot() {
  return CATEGORIES.map((category) => {
    const byId = Object.fromEntries(finalistsFor(category.id).map((finalist) => [finalist.id, finalist]))
    return {
      id: category.id,
      name: category.name,
      voted: store.votes[category.id] !== undefined,
      finalists: orderFor(category.id).map((id) => byId[id]),
    }
  })
}

export function castVote(categoryId, candidateId) {
  const id = Number(categoryId)
  if (store.votes[id] !== undefined) throw new ApiError(409, 'already_voted')
  if (!finalistsFor(id).some((finalist) => finalist.id === Number(candidateId))) {
    throw new ApiError(422, 'invalid_candidate')
  }
  store.votes[id] = Number(candidateId)
  store.recorded_at = new Date().toISOString()
  save()
  return { recorded: true }
}

// Only this voter's own progress. Never anyone's vote counts.
export function getSummary() {
  return {
    voted_ids: Object.keys(store.votes).map(Number),
    total: CATEGORIES.length,
    reference: store.reference,
    recorded_at: store.recorded_at,
  }
}

export function resetVoting() {
  signedIn = false
  try {
    sessionStorage.removeItem(SESSION_KEY)
  } catch {
    // nothing to clear
  }
  store = emptyStore()
  save()
  bumpDemoVersion()
}