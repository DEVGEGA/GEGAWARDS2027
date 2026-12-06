// A 4:5 arch crop. With no src it shows a neutral silhouette placeholder.
// Set the width from outside, for example className="w-12".
export default function ArchImage({ src, alt = '', className = '' }) {
  return (
    <div
      className={`relative aspect-[4/5] overflow-hidden rounded-t-full ${src ? '' : 'bg-tint'} ${className}`}
    >
      {src ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover grayscale"
        />
      ) : (
        <svg
          viewBox="0 0 40 50"
          aria-hidden="true"
          preserveAspectRatio="xMidYMax slice"
          fill="currentColor"
          className="absolute inset-0 h-full w-full opacity-40"
        >
          <circle cx="20" cy="19" r="7" />
          <path d="M6 50c0-11 6-17 14-17s14 6 14 17z" />
        </svg>
      )}
    </div>
  )
}