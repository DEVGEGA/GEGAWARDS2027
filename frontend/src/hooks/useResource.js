import { useEffect, useState, useSyncExternalStore } from 'react'
import { getDemoVersion, subscribeDemo } from '../lib/demoBus.js'

// Loads data through a function from src/api. Keeps showing the previous data
// while a reload is running, so the page never blanks. In demo mode it reloads
// whenever a demo switch changes. load must be a stable function.
export default function useResource(key, load) {
  const demoVersion = useSyncExternalStore(subscribeDemo, getDemoVersion)
  const [tick, setTick] = useState(0)
  const [result, setResult] = useState({ requestKey: null, data: null, error: null })
  const requestKey = `${key}|${demoVersion}|${tick}`

  useEffect(() => {
    let ignore = false
    load().then(
      (payload) => {
        if (!ignore) setResult({ requestKey, data: payload.data, error: null })
      },
      (error) => {
        if (!ignore) setResult({ requestKey, data: null, error })
      },
    )
    return () => {
      ignore = true
    }
  }, [requestKey, load])

  return {
    data: result.data,
    error: result.error,
    loading: result.requestKey !== requestKey,
    reload: () => setTick((value) => value + 1),
  }
}