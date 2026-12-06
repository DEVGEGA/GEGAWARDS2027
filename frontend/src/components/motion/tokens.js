// Motion tokens. Durations are in seconds (Motion's unit). Keep them in sync
// with the matching --ease-* values in src/styles/tokens.css.
export const DURATION = { fast: 0.15, base: 0.25, slow: 0.4, draw: 0.7 }

export const EASE = {
  out: [0.22, 1, 0.36, 1], // things arriving
  inOut: [0.65, 0, 0.35, 1], // things changing state
}

// Very old browsers lack IntersectionObserver. There we skip scroll-triggered
// motion and simply show the content, so nothing stays invisible.
export const CAN_OBSERVE = typeof window !== 'undefined' && 'IntersectionObserver' in window