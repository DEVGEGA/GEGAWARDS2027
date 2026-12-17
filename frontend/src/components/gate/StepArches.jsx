// Progress through a form, drawn as thin lines. current is 1-based. label is
// required and is the whole text alternative, for example "Step 2 of 6".
export default function StepArches({ total = 5, current = 1, label, className = '' }) {
  return (
    <div role="img" aria-label={label} className={`flex gap-2 ${className}`}>
      {Array.from({ length: total }, (_, index) => {
        const step = index + 1
        const look = step < current ? 'bg-current' : step === current ? 'bg-gold' : 'bg-current opacity-20'
        return <span key={step} aria-hidden="true" className={`block h-0.5 w-10 transition-colors duration-250 ${look}`} />
      })}
    </div>
  )
}