import { useRef } from 'react'
import { motion, useInView } from 'motion/react'
import { DURATION, EASE } from '../motion/tokens.js'

// One gate. state: 'open' (gold), 'upcoming' (thin outline) or 'closed' (faint).
// The words (label and status) carry the meaning; the arch is decoration.
// When the open gate scrolls into view, the gold fill rises from the bottom.
export default function GateArch({ state = 'upcoming', numeral, label, status, className = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const filled = state === 'open' && inView

  return (
    <div className={`flex items-center gap-4 md:flex-col md:items-start ${className}`}>
      <span
        ref={ref}
        aria-hidden="true"
        className={`relative flex h-14 w-10 shrink-0 items-end justify-center overflow-hidden rounded-t-full border border-b-0 pb-2 font-numeral text-sm transition-colors duration-400 md:h-20 md:w-14 md:text-base ${
          filled ? 'border-gold' : 'border-current'
        } ${state === 'closed' ? 'opacity-35' : ''}`}
      >
        <motion.span
          className="absolute inset-0 origin-bottom bg-gold"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: filled ? 1 : 0 }}
          transition={{ duration: DURATION.slow, ease: EASE.inOut }}
        />
        <span className={`relative transition-colors duration-400 ${filled ? 'text-ink' : ''}`}>
          {numeral}
        </span>
      </span>
      <div>
        <p className="text-sm tracking-[0.16em] uppercase">{label}</p>
        <p className={`text-base ${state === 'open' ? 'font-bold' : 'text-muted'}`}>{status}</p>
      </div>
    </div>
  )
}