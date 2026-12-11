import { motion } from 'motion/react'
import { CAN_OBSERVE, DURATION, EASE } from './tokens.js'

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } }
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: DURATION.slow, ease: EASE.out } },
}

// A group whose children reveal one after another, once, on scroll.
export function Stagger({ className = '', children }) {
  if (!CAN_OBSERVE) return <div className={className}>{children}</div>
  return (
    <motion.div
      className={className}
      variants={container}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
    >
      {children}
    </motion.div>
  )
}

export function StaggerItem({ className = '', children }) {
  return (
    <motion.div className={className} variants={item}>
      {children}
    </motion.div>
  )
}