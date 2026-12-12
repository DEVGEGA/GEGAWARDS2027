import Seal from '../../assets/svg/shapes/seal-mark.svg?react'

export default function SealMark({ size = 96, label, className = '' }) {
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true }
  return (
    <Seal
      width={size}
      height={size}
      strokeWidth={144 / size}
      className={`text-gold ${className}`}
      {...a11y}
    />
  )
}