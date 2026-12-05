import BandDivider from './BandDivider.jsx'

// One full-width band. tone is the band's colour: 'ink', 'ivory' or 'paper'.
// Pass divider={false} for the first band on a page.
// Rule: never place two bands of the same tone next to each other.
export default function PageSection({
  tone = 'ivory',
  divider = true,
  as: Tag = 'section',
  className = '',
  children,
  ...rest
}) {
  return (
    <Tag data-tone={tone} className={`relative ${className}`} {...rest}>
      {divider && <BandDivider tone={tone} />}
      <div className="mx-auto w-full max-w-6xl px-5 py-12 md:px-8 md:py-20">
        {children}
      </div>
    </Tag>
  )
}