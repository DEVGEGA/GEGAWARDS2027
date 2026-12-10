import { useState, useSyncExternalStore } from 'react'
import { useSearchParams } from 'react-router'
import {
  PHASE_KEYS,
  PRESETS,
  STATES,
  activePresetId,
  applyPreset,
  getDemoState,
  setFail,
  setNews,
  setPhase,
} from '../../api/mock/demo.js'
import { resetVoting } from '../../api/mock/voting.js'
import { subscribeDemo } from '../../lib/demoBus.js'

const PHASE_LABELS = {
  info_site: 'Info site',
  nominations: 'Nominations',
  screening: 'Screening (Shortlist)',
  jury: 'Jury',
  voting: 'Voting',
  audit: 'Audit',
  results: 'Results',
}
const FAIL_OPTIONS = [
  ['', 'No failure'],
  ['422', '422 validation'],
  ['429', '429 too many attempts'],
  ['500', '500 server error'],
  ['offline', 'Offline'],
  ['vote409', 'Cast vote returns 409 (already voted)'],
  ['vote401', 'Cast vote returns 401 (session expired)'],
]

// Client demo tool. Loaded only when mocks are on, so it cannot reach the real
// site. Opens by itself with ?demo=1; the ribbon opens it on any page.
export default function DemoMode() {
  const [params] = useSearchParams()
  const [open, setOpen] = useState(params.get('demo') === '1')
  const demo = useSyncExternalStore(subscribeDemo, getDemoState)
  const activeId = activePresetId(demo)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        data-tone="paper"
        className="rule-all fixed bottom-3 left-3 z-50 min-h-12 px-4 text-sm font-bold tracking-[0.16em] uppercase"
      >
        Demo mode
      </button>

      {open && (
        <section
          aria-label="Demo controls"
          data-tone="paper"
          className="rule-t fixed inset-x-0 bottom-0 z-50 max-h-[80vh] overflow-y-auto p-5"
        >
          <div className="mx-auto max-w-3xl">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-heading text-2xl leading-tight">Demo controls</h2>
              <button type="button" onClick={() => setOpen(false)} className="rule-all min-h-12 px-5 font-bold">
                Close
              </button>
            </div>

            <h3 className="mt-6 text-sm tracking-[0.16em] uppercase">Presets</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={activeId === preset.id}
                  onClick={() => applyPreset(preset.id)}
                  className={`min-h-12 border border-current px-4 ${activeId === preset.id ? 'bg-ink text-ivory' : ''}`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <h3 className="mt-6 text-sm tracking-[0.16em] uppercase">Each phase</h3>
            <div className="mt-2 grid gap-4 md:grid-cols-2">
              {PHASE_KEYS.map((key) => (
                <fieldset key={key}>
                  <legend className="font-bold">{PHASE_LABELS[key]}</legend>
                  <div className="flex flex-wrap gap-x-4">
                    {STATES.map((value) => (
                      <label key={value} className="inline-flex min-h-12 items-center gap-2 capitalize">
                        <input
                          type="radio"
                          name={`demo-${key}`}
                          value={value}
                          checked={demo.phases[key] === value}
                          onChange={() => setPhase(key, value)}
                          className="accent-ink h-5 w-5"
                        />
                        {value}
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}
            </div>

            <label className="mt-6 inline-flex min-h-12 items-center gap-2">
              <input
                type="checkbox"
                checked={demo.news}
                onChange={(event) => setNews(event.target.checked)}
                className="accent-ink h-5 w-5"
              />
              Show sample news items
            </label>

            <label className="mt-4 block">
              <span className="text-sm tracking-[0.16em] uppercase">Simulate a failure</span>
              <select
                value={demo.fail}
                onChange={(event) => setFail(event.target.value)}
                className="mt-2 block min-h-12 w-full border-b border-current bg-transparent"
              >
                {FAIL_OPTIONS.map(([value, text]) => (
                  <option key={value} value={value}>
                    {text}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={resetVoting}
              className="rule-all mt-6 min-h-12 px-5 font-bold"
            >
              Reset demo votes and sign-in
            </button>

            <p className="text-muted mt-6">
              Demo codes: 123456 works, 000000 is expired, three wrong codes lock you out. Nominating twice in
              the same category shows the duplicate message. Add ?verify=sms to the address for the phone version.
            </p>
          </div>
        </section>
      )}
    </>
  )
}