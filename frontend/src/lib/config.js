// The one place that reads settings from the .env files (rule FR3).
// Values from .env files are always text, so compare with 'true'.
export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true'
export const API_BASE = import.meta.env.VITE_API_BASE || '/api'
export const SHOW_DEV_PAGES = USE_MOCKS

// How the one-time code is sent: 'email' or 'sms'. On the demo site, adding
// ?verify=sms to the address shows the phone version. On the real site only
// the VITE_VERIFY_BY setting counts.
const demoOverride =
  import.meta.env.VITE_USE_MOCKS === 'true' && typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('verify')
    : null
export const VERIFY_BY = demoOverride === 'sms' || import.meta.env.VITE_VERIFY_BY === 'sms' ? 'sms' : 'email'