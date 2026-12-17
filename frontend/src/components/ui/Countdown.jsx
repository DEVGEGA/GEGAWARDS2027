import { useEffect, useRef, useState } from 'react'
import usePhases from '../../hooks/usePhases.js'

const pad = (n) => String(n).padStart(2, '0')
const NAMES = { nominations: 'Nominations', screening: 'Shortlisting', jury: 'Jury rating', voting: 'Public vote' }

function parts(ms) {
  const s = Math.floor(ms / 1000)
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 }
}

function useLeft(to, fast) {
  const target = Date.parse(to)
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), fast ? 1000 : 30000)
    return () => clearInterval(id)
  }, [fast])
  return Math.max(0, target - now)
}

// What each gate counts towards, taken from the API's states and dates.
function targetFor(phase) {
  if (!phase) return null
  if (phase.state === 'open' && phase.closes_at) return { verb: 'closes', to: phase.closes_at }
  if (phase.state === 'upcoming' && phase.opens_at) return { verb: 'opens', to: phase.opens_at }
  return null
}

function Big({ to, onDone }) {
  const left = useLeft(to, true)
  const fired = useRef(false)
  useEffect(() => {
    if (left === 0 && !fired.current) {
      fired.current = true
      onDone?.()
    }
  }, [left, onDone])
  const t = parts(left)
  return (
    <div role="timer" className="font-numeral flex gap-5 md:gap-10">
      {[['Days', t.d], ['Hours', t.h], ['Min', t.m], ['Sec', t.s]].map(([unit, value]) => (
        <div key={unit} className="text-center">
          <span key={value} className="tick block text-4xl tabular-nums sm:text-6xl md:text-7xl">{pad(value)}</span>
          <span className="font-body text-muted text-sm tracking-[0.16em] uppercase">{unit}</span>
        </div>
      ))}
    </div>
  )
}

export function NextCountdown({ className = '' }) {
  const { data, reload } = usePhases()
  const byKey = Object.fromEntries((data ?? []).map((p) => [p.key, p]))
  const key = Object.keys(NAMES).find((k) => targetFor(byKey[k]))
  if (!key) return null
  const { verb, to } = targetFor(byKey[key])
  return (
    <div className={className}>
      <p className="text-muted mb-3 text-sm tracking-[0.16em] uppercase">
        {NAMES[key]} {key === 'nominations' ? verb.replace(/s$/, '') : verb} in
      </p>
      <Big key={`${key}-${verb}`} to={to} onDone={reload} />
    </div>
  )
}

function Small({ verb, to }) {
  const t = parts(useLeft(to, false))
  return (
    <span role="timer" className="text-muted mt-1 block text-sm">
      {verb === 'closes' ? 'Closes' : 'Opens'} in {t.d}d {pad(t.h)}h {pad(t.m)}m
    </span>
  )
}

export function GateCountdown({ phase }) {
  const target = targetFor(phase)
  return target ? <Small verb={target.verb} to={target.to} /> : null
}