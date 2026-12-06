import { motion } from 'motion/react'
import { CAN_OBSERVE, DURATION, EASE } from './tokens.js'

// Scroll reveal that plays once. Never wrap the first screen's headline, the
// main image, or any vote button in this: hidden content delays loading
// (LCP) and a vote button must never be delayed (FR5).
export default function FadeUp({ delay = 0, className = '', children }) {
  if (!CAN_OBSERVE) return <div className={className}>{children}</div>
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: DURATION.slow, ease: EASE.out, delay }}
    >
      {children}
    </motion.div>
  )
}