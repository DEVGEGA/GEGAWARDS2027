// A list of rows separated by hairline rules. No cards.
// ordered: true for numbered content such as the five gates.
export default function RuledList({ ordered = false, label, className = '', children }) {
  const Tag = ordered ? 'ol' : 'ul'
  return (
    <Tag role="list" aria-label={label} className={`rule-t ${className}`}>
      {children}
    </Tag>
  )
}