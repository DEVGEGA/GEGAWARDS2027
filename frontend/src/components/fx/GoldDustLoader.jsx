import { lazy, Suspense, useEffect, useState } from 'react'

const GoldDust = lazy(() => import('./GoldDust.jsx'))

// Skipped for reduced motion, data saver and low-core phones, and loaded only
// after the page is idle, so it never delays the first paint.
function allowed() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if ((navigator.hardwareConcurrency ?? 4) < 4) return false
  return !navigator.connection?.saveData
}

export default function GoldDustLoader() {
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (!allowed()) return undefined
    const start = () => setOn(true)
    const idle = 'requestIdleCallback' in window
    const id = idle ? window.requestIdleCallback(start, { timeout: 2500 }) : window.setTimeout(start, 1500)
    return () => (idle ? window.cancelIdleCallback(id) : window.clearTimeout(id))
  }, [])
  return on ? (
    <Suspense fallback={null}>
      <GoldDust />
    </Suspense>
  ) : null
}