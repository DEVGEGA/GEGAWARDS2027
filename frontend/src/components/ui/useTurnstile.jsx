/* eslint-disable react-refresh/only-export-components */
import { useEffect, useRef, useState } from 'react'

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY
let loading

function loadScript() {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.onload = resolve
    script.onerror = () => {
      loading = undefined
      script.remove()
      reject(new Error('turnstile'))
    }
    document.head.appendChild(script)
  })
  return loading
}

function Widget({ onToken }) {
  const box = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let id
    let gone = false
    loadScript()
      .then(() => {
        if (gone) return
        id = window.turnstile.render(box.current, {
          sitekey: SITE_KEY,
          size: 'flexible',
          callback: onToken,
          'expired-callback': () => onToken(''),
          'error-callback': () => onToken(''),
        })
      })
      .catch(() => setFailed(true))
    return () => {
      gone = true
      if (id !== undefined) window.turnstile.remove(id)
      onToken('')
    }
  }, [onToken])

  return (
    <div className="mt-6">
      <div ref={box} />
      {failed && <p role="alert" className="text-error">The security check could not load. Refresh the page.</p>}
    </div>
  )
}

// Without a site key (local work and the demo) the token is the placeholder 'mock'.
export default function useTurnstile() {
  const [token, setToken] = useState(SITE_KEY ? '' : 'mock')
  const [round, setRound] = useState(0)
  return {
    token,
    reset: () => setRound((n) => n + 1),
    widget: SITE_KEY ? <Widget key={round} onToken={setToken} /> : null,
  }
}
