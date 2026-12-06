import { useEffect, useRef, useState } from 'react'
import { animate, useInView, useReducedMotion } from 'motion/react'
import { CAN_OBSERVE, DURATION, EASE } from './tokens.js'

// Counts from 0 to value once, when scrolled into view. The final number is
// always reserved invisibly, so the layout never shifts, and screen readers
// hear only the final number.
export default function CountUp({ value, format = String, className = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(0)

  useEffect(() => {
    if (!inView || reduce) return undefined
    const controls = animate(0, value, {
      duration: DURATION.draw,
      ease: EASE.out,
      onUpdate: (latest) => setShown(Math.round(latest)),
    })
    return () => controls.stop()
  }, [inView, reduce, value])

  const display = reduce || !CAN_OBSERVE ? value : shown

  return (
    <span ref={ref} className={`inline-grid ${className}`}>
      <span aria-hidden="true" className="invisible col-start-1 row-start-1">
        {format(value)}
      </span>
      <span aria-hidden="true" className="col-start-1 row-start-1">
        {format(display)}
      </span>
      <span className="sr-only">{format(value)}</span>
    </span>
  )
}