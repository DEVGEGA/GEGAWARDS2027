const FILL = {
  ink: 'bg-ink',
  ivory: 'bg-ivory',
  paper: 'bg-paper',
}

// Draws one 48px arch on the line between two bands, in the colour of the band
// BELOW the line. PageSection places it at the top of that lower band.
export default function BandDivider({ tone }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute top-0 left-1/2 h-6 w-12 -translate-x-1/2 -translate-y-full rounded-t-full ${FILL[tone]}`}
    />
  )
}