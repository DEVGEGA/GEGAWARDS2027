// Placeholder seal: two thin rings with a small arch. Flat gold, no glow.
// Pass label to give it an accessible name; leave it out when it is decoration.
export default function SealMark({ size = 96, label, className = '' }) {
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true }
  return (
    <svg
      viewBox="0 0 96 96"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={`text-gold ${className}`}
      {...a11y}
    >
      <circle cx="48" cy="48" r="45" vectorEffect="non-scaling-stroke" />
      <circle cx="48" cy="48" r="37" vectorEffect="non-scaling-stroke" />
      <path d="M38 64V50a10 10 0 0 1 20 0v14" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}