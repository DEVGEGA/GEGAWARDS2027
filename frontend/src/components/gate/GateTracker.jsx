import GateArch from './GateArch.jsx'

// The five gates. gates = [{ key, label, state, status }, ...] in order.
// The states come from the API (rule FR1); this component never works them out.
export default function GateTracker({ gates, label, className = '' }) {
  return (
    <ol aria-label={label} className={`grid gap-5 md:grid-cols-5 md:gap-6 ${className}`}>
      {gates.map((gate, index) => (
        <li key={gate.key} aria-current={gate.state === 'open' ? 'step' : undefined}>
          <GateArch
            state={gate.state}
            numeral={String(index + 1).padStart(2, '0')}
            label={gate.label}
            status={gate.status}
          />
        </li>
      ))}
    </ol>
  )
}