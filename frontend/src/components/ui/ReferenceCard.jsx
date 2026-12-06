import { useRef, useState } from 'react'
import { copy } from '../../lib/copy.js'
import SecondaryButton from './SecondaryButton.jsx'

// Modern browsers first, then the older method, so cheap phones still copy.
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // fall through to the older method
  }
  try {
    const field = document.createElement('textarea')
    field.value = text
    field.setAttribute('readonly', '')
    field.style.position = 'fixed'
    field.style.opacity = '0'
    document.body.appendChild(field)
    field.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(field)
    return ok
  } catch {
    return false
  }
}

// A paper receipt sheet showing a reference code with a Copy button.
export default function ReferenceCard({ label, code, className = '' }) {
  const [copied, setCopied] = useState(false)
  const codeRef = useRef(null)

  async function handleCopy() {
    const ok = await copyText(code)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } else if (codeRef.current) {
      // Last resort: highlight the code so the person can copy it by hand.
      window.getSelection()?.selectAllChildren(codeRef.current)
    }
  }

  return (
    <div data-tone="paper" className={`rule-all p-5 md:p-8 ${className}`}>
      <p className="text-muted text-sm tracking-[0.16em] uppercase">{label}</p>
      <p ref={codeRef} className="font-numeral mt-3 text-2xl tracking-[0.04em] break-all md:text-5xl">
        {code}
      </p>
      <div className="mt-5">
        <SecondaryButton onClick={handleCopy}>{copied ? copy.ui.copied : copy.ui.copy}</SecondaryButton>
        <span className="sr-only" aria-live="polite">
          {copied ? copy.ui.copied : ''}
        </span>
      </div>
    </div>
  )
}