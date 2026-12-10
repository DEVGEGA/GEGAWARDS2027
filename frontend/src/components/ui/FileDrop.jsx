import { useEffect, useId, useState } from 'react'
import { copy } from '../../lib/copy.js'

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp']
const MAX_BYTES = 2 * 1024 * 1024

// Arch-shaped photo picker. The browser checks type and size for a quick,
// friendly message; the server must re-check everything later.
export default function FileDrop({ label, helper, onChange, initialFile = null, className = '' }) {
  const id = useId()
  const [preview, setPreview] = useState(() => (initialFile ? URL.createObjectURL(initialFile) : null))
  const [fileName, setFileName] = useState(initialFile ? initialFile.name : '')
  const [error, setError] = useState('')

  // Free the preview from memory when it is replaced or the component closes.
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview)
    },
    [preview],
  )

  function reject(event, message) {
    setError(message)
    setPreview(null)
    setFileName('')
    event.target.value = ''
    onChange?.(null)
  }

  function handleChange(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (!ALLOWED.includes(file.type)) return reject(event, copy.photo.wrongType)
    if (file.size > MAX_BYTES) return reject(event, copy.photo.tooLarge)
    setError('')
    setFileName(file.name)
    setPreview(URL.createObjectURL(file))
    onChange?.(file)
  }

  const describedBy = [helper && `${id}-help`, error && `${id}-error`].filter(Boolean).join(' ') || undefined

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className={`focus-ring-within relative flex aspect-[4/5] w-44 cursor-pointer items-center justify-center overflow-hidden rounded-t-full px-4 text-center ${
          error ? 'border-error border border-dashed' : 'dashed-30'
        }`}
      >
        {preview ? (
          <img src={preview} alt="" className="absolute inset-0 h-full w-full object-cover grayscale" />
        ) : (
          <span className="text-sm tracking-[0.16em] uppercase">{label}</span>
        )}
        <input
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleChange}
          aria-describedby={describedBy}
          aria-invalid={error ? 'true' : undefined}
          className="sr-only"
        />
      </label>
      {fileName && <p className="text-muted mt-3 max-w-[11rem] text-sm break-all">{fileName}</p>}
      {helper && (
        <p id={`${id}-help`} className="text-muted mt-3 max-w-xs">
          {helper}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-error mt-2 max-w-xs">
          {error}
        </p>
      )}
    </div>
  )
}