export const isFilled = (value) => value.trim().length > 0

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const isEmail = (value) => EMAIL.test(value.trim())

const stripPhone = (value) => value.replace(/[\s\-().]/g, '')

// Nigerian mobile numbers: 0801 234 5678, +234 801 234 5678 or 234801...
export const isNigerianMobile = (value) => /^(?:\+?234|0)[789][01]\d{8}$/.test(stripPhone(value))

// The format the server will receive: +2348012345678
export function toE164(value) {
  const digits = stripPhone(value)
  if (digits.startsWith('+')) return digits
  if (digits.startsWith('234')) return `+${digits}`
  return `+234${digits.replace(/^0/, '')}`
}

export function isHttpsLink(value) {
  try {
    const url = new URL(value.trim())
    return url.protocol === 'https:' && url.hostname.includes('.')
  } catch {
    return false
  }
}