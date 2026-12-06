import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import SealMark from '../ui/SealMark.jsx'
import { DURATION, EASE } from './tokens.js'

// The seal drops in once after a vote, with a short vibration where supported.
// Mount it only after the vote has been recorded.
export default function SealStamp({ size = 160, label, className = '' }) {
  const reduce = useReducedMotion()

  useEffect(() => {
    if (reduce) return
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(30)
    }
  }, [reduce])

  return (
    <motion.div
      className={className}
      initial={{ scale: 1.4, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: DURATION.slow, ease: EASE.out }}
    >
      <SealMark size={size} label={label} />
    </motion.div>
  )
}