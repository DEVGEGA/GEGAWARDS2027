import { dateRange, shortDate } from './dates.js'

// The five public gates and the phase each one follows. Wording is the copy deck's.
export const GATES = [
  { key: 'nominations', name: 'Nominations', line: 'The public nominates people and institutions in 20 categories. There is no entry fee.' },
  { key: 'screening', name: 'Shortlist', line: 'The GEGA team reviews every entry and shortlists seven nominees per category.' },
  { key: 'jury', name: 'Jury', line: 'Six jurors rate the shortlist from one to five stars, in private. The top three in each category become finalists.' },
  { key: 'voting', name: 'Public Vote', line: 'Verified voters choose one finalist in each category. The public vote alone decides the winner.' },
  { key: 'results', name: 'Results', line: 'Votes are locked, audited and sealed. Winners are announced on awards night.' },
]

function statusText(phase) {
  if (phase.state === 'open') return 'OPEN NOW'
  if (phase.state === 'closed') return 'Closed'
  return phase.opens_at ? `Opens ${shortDate(phase.opens_at)}` : 'April'
}

// Props for the GateTracker. States come from the API; this only picks the
// words (FR1). With no data yet the five names show as neutral outlines.
export function buildGates(phases) {
  return GATES.map((gate) => {
    const phase = phases?.find((item) => item.key === gate.key)
    if (!phase) return { key: gate.key, label: gate.name, state: 'upcoming', status: '' }
    return { key: gate.key, label: gate.name, state: phase.state, status: statusText(phase) }
  })
}

// The date line under a gate name in the list. The results date is not fixed yet.
export function gateMeta(phase) {
  return phase?.opens_at && phase?.closes_at ? dateRange(phase.opens_at, phase.closes_at) : 'April'
}