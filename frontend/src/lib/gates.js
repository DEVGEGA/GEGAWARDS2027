import { dateRange, shortDate } from './dates.js'

// The five public stages and the phase each one follows. Wording is Charles's (14 December).
export const GATES = [
  { key: 'nominations', name: 'Nominations', line: 'Anyone can nominate, free, in any of the 24 categories.' },
  { key: 'screening', name: 'Shortlisting', line: 'The GEGA team reviews every entry and draws up a shortlist.' },
  { key: 'jury', name: 'Jury', line: 'An independent jury selects the finalists in the voting categories and decides the four jury honours.' },
  { key: 'voting', name: 'Public vote', line: 'The finalists are announced and the public vote decides the winner.' },
  { key: 'audit', name: 'Audit and seal', line: 'Our audit partners check the results before awards night.' },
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

// The date line under a stage name in the list.
export function gateMeta(phase) {
  return phase?.opens_at && phase?.closes_at ? dateRange(phase.opens_at, phase.closes_at) : 'April'
}