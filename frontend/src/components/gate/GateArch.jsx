const ARCH = {
  open: 'bg-gold text-ink',
  upcoming: 'border border-b-0 border-current',
  closed: 'border border-b-0 border-current opacity-35',
}

// One gate. state: 'open' (gold), 'upcoming' (thin outline) or 'closed' (faint).
// The words (label and status) carry the meaning; the arch is decoration.
export default function GateArch({ state = 'upcoming', numeral, label, status, className = '' }) {
  return (
    <div className={`flex items-center gap-4 md:flex-col md:items-start ${className}`}>
      <span
        aria-hidden="true"
        className={`flex h-14 w-10 shrink-0 items-end justify-center rounded-t-full pb-2 font-numeral text-sm transition-colors duration-250 md:h-20 md:w-14 md:text-base ${ARCH[state]}`}
      >
        {numeral}
      </span>
      <div>
        <p className="text-sm tracking-[0.16em] uppercase">{label}</p>
        <p className={`text-base ${state === 'open' ? 'font-bold' : 'text-muted'}`}>{status}</p>
      </div>
    </div>
  )
}