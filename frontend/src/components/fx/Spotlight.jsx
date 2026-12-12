import { useEffect, useRef } from 'react'

// A soft gold glow that follows the mouse. Desktop only, and off for reduced motion.
export default function Spotlight() {
  const ref = useRef(null)
  useEffect(() => {
    const ok = window.matchMedia(
      '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    ).matches
    const el = ref.current
    if (!ok || !el) return undefined
    let frame = 0
    let x = 0
    let y = 0
    const paint = () => {
      frame = 0
      el.style.transform = `translate3d(${x - 300}px, ${y - 300}px, 0)`
      el.style.opacity = '1'
    }
    const move = (event) => {
      x = event.clientX
      y = event.clientY
      if (!frame) frame = requestAnimationFrame(paint)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      window.removeEventListener('pointermove', move)
      cancelAnimationFrame(frame)
    }
  }, [])
  return <div ref={ref} aria-hidden="true" className="spotlight" />
}