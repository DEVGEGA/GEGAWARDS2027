import { useRef } from 'react'
import { useInView } from 'motion/react'
import { CAN_OBSERVE } from './tokens.js'

// Wrap an inline SVG whose shapes are strokes with pathLength="1". The CSS in
// base.css draws them one after another once the wrapper scrolls into view.
export default function ArchDraw({ delay = 0, className = '', children, ...rest }) {
  const ref = useRef(null)
  const seen = useInView(ref, { once: true, amount: 0.3 })
  const drawn = seen || !CAN_OBSERVE
  return (
    <div
      ref={ref}
      style={{ '--draw-delay': `${delay}ms` }}
      className={`arch-draw ${drawn ? 'is-drawn' : ''} ${className}`} {...rest}
    >
      {children}
    </div>
  )
}