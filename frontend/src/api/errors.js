// status 0 means the network failed (offline, blocked or timed out).
export class ApiError extends Error {
  constructor(status, message = '', errors = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}