const GATE_NAMES = {
  nominations: 'Nominations',
  shortlist: 'Shortlist',
  jury: 'Jury',
  vote: 'Public Vote',
  results: 'Results',
}
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// Lagos is UTC+1 all year with no daylight saving, so no time-zone library is
// needed and the result is the same on every phone.
function shortDate(iso) {
  const lagos = new Date(new Date(iso).getTime() + 60 * 60 * 1000)
  return `${lagos.getUTCDate()} ${MONTHS[lagos.getUTCMonth()]}`
}

function statusText(phase) {
  if (phase.state === 'open') return 'OPEN NOW'
  if (phase.state === 'closed') return 'Closed'
  return phase.opens_at ? `Opens ${shortDate(phase.opens_at)}` : 'April'
}

// Turns the API's phases into the props the GateTracker needs. The states come
// from the API; this only chooses the words (FR1). With no data yet, the five
// gate names show in a neutral outline so the page does not jump when it loads.
export function buildGates(phases) {
  return Object.keys(GATE_NAMES).map((key) => {
    const phase = phases?.find((item) => item.key === key)
    if (!phase) return { key, label: GATE_NAMES[key], state: 'upcoming', status: '' }
    return { key, label: GATE_NAMES[key], state: phase.state, status: statusText(phase) }
  })
}