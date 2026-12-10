import { useEffect, useState } from 'react'

const KEY = 'gega-nomination-draft-v1'

function read(initial) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY))
    if (saved && typeof saved === 'object') return { ...initial, ...saved }
  } catch {
    // storage blocked or unreadable: start fresh
  }
  return initial
}

// Form answers kept in React and saved in this tab's sessionStorage, so a
// refresh does not lose them. Never put the code or a file in here.
export default function useDraft(initial) {
  const [draft, setDraft] = useState(() => read(initial))

  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(draft))
    } catch {
      // private mode: the draft just will not survive a refresh
    }
  }, [draft])

  const update = (patch) => setDraft((current) => ({ ...current, ...patch }))
  const reset = () => {
    try {
      sessionStorage.removeItem(KEY)
    } catch {
      // nothing to clear
    }
    setDraft(initial)
  }
  return [draft, update, reset]
}