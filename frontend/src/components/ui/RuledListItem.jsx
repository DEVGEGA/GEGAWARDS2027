import CheckMark from './CheckMark.jsx'

// mark: 'selected' (gold tick in a small arch), 'done' (black tick in a square)
// or 'todo' (outline arch). markLabel is the word beside it, from the deck.
function Mark({ kind }) {
  if (kind === 'selected') {
    return (
      <span aria-hidden="true" className="flex h-7 w-6 items-center justify-center rounded-t-full bg-gold">
        <CheckMark className="h-3 w-3 text-ink" />
      </span>
    )
  }
  if (kind === 'done') {
    return (
      <span aria-hidden="true" className="flex h-7 w-7 items-center justify-center border border-current">
        <CheckMark className="h-4 w-4" />
      </span>
    )
  }
  if (kind === 'todo') {
    return <span aria-hidden="true" className="block h-7 w-5 rounded-t-full border border-b-0 border-current" />
  }
  return null
}

// One row. as: 'div' (default, not clickable), 'button', 'a', or a router Link.
export default function RuledListItem({
  as: Tag = 'div',
  numeral,
  title,
  meta,
  tag,
  mark,
  markLabel,
  className = '',
  children,
  ...rest
}) {
  const interactive = Tag !== 'div'
  const props = Tag === 'button' ? { type: 'button', ...rest } : rest

  return (
    <li className="rule-b">
      <Tag
        className={`flex min-h-16 w-full items-start gap-4 py-4 text-left ${
          interactive ? 'hover:bg-tint cursor-pointer' : ''
        } ${className}`}
        {...props}
      >
        {numeral && (
          <span aria-hidden="true" className="font-numeral w-10 shrink-0 text-lg md:w-14 md:text-xl">
            {numeral}
          </span>
        )}
        <span className="block min-w-0 flex-1">
          <span className="font-heading block text-xl leading-tight md:text-2xl">{title}</span>
          {meta && <span className="text-muted mt-1 block text-sm tracking-[0.16em] uppercase">{meta}</span>}
          {children && <span className="text-muted mt-1 block">{children}</span>}
          {tag && (
            <span className="mt-2 inline-block bg-gold px-2 py-0.5 text-sm font-bold tracking-[0.16em] text-ink uppercase">
              {tag}
            </span>
          )}
        </span>
        {mark && (
          <span className="flex shrink-0 items-center gap-2">
            {markLabel && <span className="text-sm tracking-[0.16em] uppercase">{markLabel}</span>}
            <Mark kind={mark} />
          </span>
        )}
      </Tag>
    </li>
  )
}