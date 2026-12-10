import { longDateYear } from './dates.js'

// "17 March 2027, 14:32" in Lagos time (UTC+1, no daylight saving).
export function dateTime(iso) {
  const lagos = new Date(new Date(iso).getTime() + 60 * 60 * 1000)
  const hours = String(lagos.getUTCHours()).padStart(2, '0')
  const minutes = String(lagos.getUTCMinutes()).padStart(2, '0')
  return `${longDateYear(iso)}, ${hours}:${minutes}`
}