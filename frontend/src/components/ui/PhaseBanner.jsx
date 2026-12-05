const MARK = {
  open: 'bg-gold',
  upcoming: 'border border-b-0 border-current',
  closed: 'border border-b-0 border-current opacity-35',
}

// A strip that says which phase a page is in. label is the short status
// (for example OPEN NOW); children is the sentence from the copy deck.
export default function PhaseBanner({ state = 'open', label, children, className = '' }) {
  return (
    <div className={`rule-t rule-b flex items-start gap-4 py-4 ${className}`}>
      <span aria-hidden="true" className={`mt-1 h-5 w-4 shrink-0 rounded-t-full ${MARK[state]}`} />
      <div>
        <p className="text-sm tracking-[0.16em] uppercase">{label}</p>
        <p className="mt-1 text-base">{children}</p>
      </div>
    </div>
  )
}