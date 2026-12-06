import { AnimatePresence, motion } from 'motion/react'
import { DURATION, EASE } from './tokens.js'

const variants = {
  enter: (direction) => ({ opacity: 0, x: 24 * direction }),
  center: { opacity: 1, x: 0, transition: { duration: DURATION.base, ease: EASE.out } },
  exit: (direction) => ({
    opacity: 0,
    x: -24 * direction,
    transition: { duration: DURATION.fast, ease: EASE.inOut },
  }),
}

// Slides one form step out and the next in. direction: 1 forward, -1 back.
// Used for the nomination steps. Do not wrap the final cast-vote button.
export default function StepTransition({ stepKey, direction = 1, className = '', children }) {
  return (
    <AnimatePresence mode="wait" initial={false} custom={direction}>
      <motion.div
        key={stepKey}
        custom={direction}
        variants={variants}
        initial="enter"
        animate="center"
        exit="exit"
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}