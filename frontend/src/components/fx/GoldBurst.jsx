import { useEffect, useRef, useState } from 'react'

export default function GoldBurst() {
  const ref = useRef(null)
  const [done, setDone] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )

  useEffect(() => {
    if (done) return undefined

    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const w = (canvas.width = window.innerWidth)
    const h = (canvas.height = window.innerHeight)
    const parts = Array.from({ length: 70 }, () => {
      const a = Math.random() * Math.PI * 2
      const v = 3 + Math.random() * 7
      return { x: w / 2, y: h * 0.38, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, r: 1 + Math.random() * 2.2 }
    })
    const start = performance.now()
    let frame = 0
    const tick = (now) => {
      const t = (now - start) / 1700
      ctx.clearRect(0, 0, w, h)
      for (const p of parts) {
        p.x += p.vx
        p.y += p.vy
        p.vx *= 0.985
        p.vy = p.vy * 0.985 + 0.12
        ctx.fillStyle = `rgba(210, 185, 127, ${Math.max(0, 1 - t)})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, 6.2832)
        ctx.fill()
      }
      if (t < 1) frame = requestAnimationFrame(tick)
      else setDone(true)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [done])

  return done ? null : <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-50" />
}