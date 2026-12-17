import { useEffect, useRef } from 'react'

// Slow gold specks that drift upward and move away from the cursor.
// It stops itself when off-screen or when the tab is hidden.
export default function GoldDust() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined
    const fine = window.matchMedia('(pointer: fine)').matches
    const count = fine ? 55 : 26
    const mouse = { x: -999, y: -999 }
    let w = 0
    let h = 0
    let frame = 0
    let visible = true

    const dots = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.2,
      vx: (Math.random() - 0.5) * 0.12,
      vy: -(0.04 + Math.random() * 0.18),
      a: 0.25 + Math.random() * 0.5,
      phase: Math.random() * 6.28,
      px: 0,
      py: 0,
    }))

    const size = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = rect.width
      h = rect.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      dots.forEach((d) => {
        d.px = d.x * w
        d.py = d.y * h
      })
    }

    const step = (time) => {
      ctx.clearRect(0, 0, w, h)
      for (const d of dots) {
        d.px += d.vx
        d.py += d.vy
        const dx = d.px - mouse.x
        const dy = d.py - mouse.y
        const dist = Math.hypot(dx, dy)
        if (dist < 120 && dist > 0) {
          const push = (120 - dist) / 120
          d.px += (dx / dist) * push * 2.2
          d.py += (dy / dist) * push * 2.2
        }
        if (d.py < -4) {
          d.py = h + 4
          d.px = Math.random() * w
        }
        if (d.px < -4) d.px = w + 4
        if (d.px > w + 4) d.px = -4
        const twinkle = 0.6 + 0.4 * Math.sin(time / 900 + d.phase)
        ctx.fillStyle = `rgba(210, 185, 127, ${d.a * twinkle})`
        ctx.beginPath()
        ctx.arc(d.px, d.py, d.r, 0, 6.2832)
        ctx.fill()
      }
    }

    const tick = (time) => {
      step(time)
      frame = requestAnimationFrame(tick)
    }
    const run = () => {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick)
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }

    const move = (event) => {
      const rect = canvas.getBoundingClientRect()
      mouse.x = event.clientX - rect.left
      mouse.y = event.clientY - rect.top
    }
    const onVisibility = () => (document.hidden ? stop() : run())

    size()
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) run()
      else stop()
    })
    observer.observe(canvas)
    if (fine) window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('resize', size)
    document.addEventListener('visibilitychange', onVisibility)
    run()

    return () => {
      stop()
      observer.disconnect()
      window.removeEventListener('pointermove', move)
      window.removeEventListener('resize', size)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
    />
  )
}