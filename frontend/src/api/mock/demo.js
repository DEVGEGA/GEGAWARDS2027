import { bumpDemoVersion } from '../../lib/demoBus.js'

export const PHASE_KEYS = ['info_site', 'nominations', 'screening', 'jury', 'voting', 'audit', 'results']
export const STATES = ['upcoming', 'open', 'closed']

const U = 'upcoming'
const O = 'open'
const C = 'closed'
const phases = (...states) => Object.fromEntries(PHASE_KEYS.map((key, index) => [key, states[index]]))

export const PRESETS = [
  { id: 'before', label: 'Before nominations', phases: phases(O, U, U, U, U, U, U) },
  { id: 'nominations', label: 'Nominations open', phases: phases(O, O, U, U, U, U, U) },
  { id: 'screening', label: 'Shortlist review', phases: phases(O, C, O, U, U, U, U) },
  { id: 'jury', label: 'Jury rating', phases: phases(O, C, C, O, U, U, U) },
  { id: 'voting', label: 'Voting open', phases: phases(O, C, C, C, O, U, U) },
  { id: 'audit', label: 'Audit', phases: phases(O, C, C, C, C, O, U) },
  { id: 'results', label: 'Results published', phases: phases(O, C, C, C, C, C, O) },
]

const STORAGE_KEY = 'gega-demo-v2'

function isValid(saved) {
  return (
    saved &&
    typeof saved === 'object' &&
    saved.phases &&
    PHASE_KEYS.every((key) => STATES.includes(saved.phases[key]))
  )
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (isValid(saved)) return { phases: saved.phases, fail: saved.fail || '', news: saved.news !== false }
  } catch {
    // storage blocked or unreadable: use the default
  }
  return { phases: { ...PRESETS[1].phases }, fail: '', news: true }
}

let state = load()

function update(next) {
  state = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // private mode: the choice just will not survive a reload
  }
  bumpDemoVersion()
}

export function getDemoState() {
  return state
}

export function setPhase(key, value) {
  update({ ...state, phases: { ...state.phases, [key]: value } })
}

export function applyPreset(id) {
  const preset = PRESETS.find((item) => item.id === id)
  if (preset) update({ ...state, phases: { ...preset.phases } })
}

export function setFail(value) {
  update({ ...state, fail: value })
}

export function setNews(value) {
  update({ ...state, news: value })
}

export function activePresetId(current) {
  const match = PRESETS.find((preset) => PHASE_KEYS.every((key) => preset.phases[key] === current.phases[key]))
  return match ? match.id : null
}