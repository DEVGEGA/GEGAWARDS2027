const STYLES =
  'inline-flex min-h-12 min-w-12 items-center justify-center border border-current bg-transparent px-6 py-3 font-body text-base font-bold leading-tight transition-colors duration-150 hover:underline hover:underline-offset-4 disabled:cursor-not-allowed disabled:text-muted disabled:no-underline aria-disabled:cursor-not-allowed aria-disabled:text-muted aria-disabled:no-underline'

// Outline button in the band's own text colour. No gold.
export default function SecondaryButton({ as: Tag = 'button', className = '', children, ...rest }) {
  const props = Tag === 'button' ? { type: 'button', ...rest } : rest
  return (
    <Tag className={`${STYLES} ${className}`} {...props}>
      {children}
    </Tag>
  )
}