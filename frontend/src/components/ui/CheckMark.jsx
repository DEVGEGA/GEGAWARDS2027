// The tick used in selected finalist rows, voted rows and selected categories.
// One place to swap when the agency's icon set arrives.
export default function CheckMark({ className = '' }) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
      className={className}
    >
      <path d="M2.5 6.5l2.5 2.5 4.5-5.5" />
    </svg>
  )
}