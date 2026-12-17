// One full-width band. tone is 'ink', 'ivory' or 'paper'. All three are dark now
// (see theme.css). divider is accepted so older pages keep working, but draws nothing.
// eslint-disable-next-line no-unused-vars
export default function PageSection({ tone = 'ivory', divider = true, as: Tag = 'section', className = '', children, ...rest }) {
  return (
    <Tag data-tone={tone} className={`relative ${className}`} {...rest}>
      <div className="mx-auto w-full max-w-6xl px-5 py-16 md:px-8 md:py-28">{children}</div>
    </Tag>
  )
}