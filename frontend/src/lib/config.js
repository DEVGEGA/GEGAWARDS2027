// Values from .env files are always text, so compare with 'true'.
export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true'
export const API_BASE = import.meta.env.VITE_API_BASE || '/api'