// A tiny change signal. In the real site nothing ever calls bumpDemoVersion(),
// so the version stays 0 and pages never refetch on their own.
let version = 0
const listeners = new Set()

export function subscribeDemo(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getDemoVersion() {
  return version
}

export function bumpDemoVersion() {
  version += 1
  listeners.forEach((listener) => listener())
}