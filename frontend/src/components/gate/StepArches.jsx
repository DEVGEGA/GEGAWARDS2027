const STEP = {
  done: 'bg-current',
  active: 'border-2 border-b-0 border-gold',
  upcoming: 'border border-b-0 border-current opacity-25',
}

// Progress through a form. current is 1-based. label is required and is the
// whole text alternative, for example "Step 2 of 5" (supplied by the caller).
export default function StepArches({ total = 5, current = 1, label, className = '' }) {
  return (
    <div role="img" aria-label={label} className={`flex gap-2 ${className}`}>
      {Array.from({ length: total }, (_, index) => {
        const step = index + 1
        const state = step < current ? 'done' : step === current ? 'active' : 'upcoming'
        return (
          <span
            key={step}
            aria-hidden="true"
            className={`block h-8 w-6 rounded-t-full transition-colors duration-250 ${STEP[state]}`}
          />
        )
      })}
    </div>
  )
}