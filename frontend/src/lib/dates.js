const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR
const SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

// Lagos is UTC+1 all year with no daylight saving, so no library is needed and
// the result is identical on every phone.
function lagos(iso) {
  return new Date(new Date(iso).getTime() + HOUR)
}

// A window closes at 00:00 on the day after its last day. The last day is the
// instant just before that.
export function lastDay(closesAt) {
  return new Date(new Date(closesAt).getTime() - 1).toISOString()
}

export function shortDate(iso) {
  const date = lagos(iso)
  return `${date.getUTCDate()} ${SHORT[date.getUTCMonth()]}`
}

export function longDate(iso) {
  const date = lagos(iso)
  return `${date.getUTCDate()} ${LONG[date.getUTCMonth()]}`
}

export function longDateYear(iso) {
  return `${longDate(iso)} ${lagos(iso).getUTCFullYear()}`
}

// "9 to 22 February 2027" or "17 March to 8 April 2027"
export function dateRange(opensAt, closesAt) {
  const start = lagos(opensAt)
  const end = lagos(lastDay(closesAt))
  const year = end.getUTCFullYear()
  if (start.getUTCMonth() === end.getUTCMonth()) {
    return `${start.getUTCDate()} to ${end.getUTCDate()} ${LONG[end.getUTCMonth()]} ${year}`
  }
  return `${start.getUTCDate()} ${LONG[start.getUTCMonth()]} to ${end.getUTCDate()} ${LONG[end.getUTCMonth()]} ${year}`
}

export function daysBetween(opensAt, closesAt) {
  return Math.round((new Date(closesAt) - new Date(opensAt)) / DAY)
}