const STYLES =
  'inline-flex min-h-12 min-w-12 items-center justify-center border border-transparent bg-gold px-6 py-3 font-body text-base font-bold leading-tight text-ink transition-colors duration-150 hover:underline hover:underline-offset-4 disabled:cursor-not-allowed disabled:border-current disabled:bg-transparent disabled:text-muted disabled:no-underline aria-disabled:cursor-not-allowed aria-disabled:border-current aria-disabled:bg-transparent aria-disabled:text-muted aria-disabled:no-underline'

// Gold fill, black text: means "you can act now". When disabled it loses the
// gold, because gold must never mark something you cannot do.
export default function PrimaryButton({ as: Tag = 'button', className = '', children, ...rest }) {
  const props = Tag === 'button' ? { type: 'button', ...rest } : rest
  return (
    <Tag className={`${STYLES} ${className}`} {...props}>
      {children}
    </Tag>
  )
}