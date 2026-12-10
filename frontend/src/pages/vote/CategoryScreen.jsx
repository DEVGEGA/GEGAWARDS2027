import { useRef, useState } from 'react'
import { api } from '../../api/client.js'
import BackIcon from '../../assets/svg/icons/icon-back-arrow.svg?react'
import FinalistRow from '../../components/ui/FinalistRow.jsx'
import PageSection from '../../components/ui/PageSection.jsx'
import PrimaryButton from '../../components/ui/PrimaryButton.jsx'
import { copy } from '../../lib/copy.js'
import { voteCopy as V } from '../../lib/copyVote.js'

const focusOnMount = (element) => {
  if (element) element.focus()
}

// One category. The parent gives it key={category.id}, so choosing starts fresh.
export default function CategoryScreen({ ballot, category, position, votedCount, notice, onVoted, onExpired, onBack }) {
  const [selected, setSelected] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)

  const isLast = ballot.categories.length - votedCount === 1

  async function cast() {
    if (lock.current) return
    if (selected === null) {
      setError(V.errors.choose)
      return
    }
    lock.current = true
    setBusy(true)
    setError('')
    try {
      await api.castVote({ category_id: category.id, candidate_id: selected })
      onVoted(category.id, V.recorded)
    } catch (failure) {
      if (failure.status === 409) onVoted(category.id, V.errors.already)
      else if (failure.status === 401) onExpired()
      else if (failure.status === 403) setError(V.closed)
      else if (failure.status === 429) setError(V.errors.tooMany)
      else if (failure.status === 0) setError(copy.errors.offline)
      else setError(copy.errors.generic)
    } finally {
      lock.current = false
      setBusy(false)
    }
  }

  return (
    <>
      <PageSection tone="ink" divider={false}>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-12 items-center gap-2 underline underline-offset-4"
        >
          <BackIcon aria-hidden="true" className="h-5 w-5" />
          {V.ballotHeading}
        </button>
        <p className="mt-4 text-sm tracking-[0.16em] uppercase">{V.categoryLabel(position)}</p>
        <div role="img" aria-label={V.voted(votedCount)} className="mt-4 flex gap-1">
          {ballot.categories.map((item) => (
            <span
              key={item.id}
              aria-hidden="true"
              className={`h-1 flex-1 ${item.voted ? 'bg-gold' : 'bg-current opacity-20'}`}
            />
          ))}
        </div>
        {notice && (
          <p aria-hidden="true" className="mt-4">
            {notice}
          </p>
        )}
      </PageSection>

      <PageSection tone="ivory">
        <div data-tone="paper" className="rule-all max-w-2xl p-5 md:p-8">
          <fieldset>
            <legend
              ref={focusOnMount}
              tabIndex={-1}
              className="font-heading text-3xl leading-tight focus:outline-none md:text-4xl"
            >
              {category.name}
            </legend>
            <p className="mt-3">{V.instruction}</p>
            <div className="mt-4">
              {category.finalists.map((finalist) => (
                <FinalistRow
                  key={finalist.id}
                  groupName={`category-${category.id}`}
                  candidate={finalist}
                  selected={selected === finalist.id}
                  onSelect={(id) => {
                    setSelected(id)
                    setError('')
                  }}
                />
              ))}
            </div>
          </fieldset>
          {error && (
            <p role="alert" className="text-error mt-4">
              {error}
            </p>
          )}
          <p className="text-muted mt-6">{V.note}</p>
        </div>
      </PageSection>

      <div data-tone="ink" className="rule-t sticky bottom-0 z-40">
        <div className="mx-auto flex w-full max-w-6xl items-center px-5 py-3 md:px-8">
          <PrimaryButton className="w-full md:w-auto" onClick={cast} disabled={busy}>
            {isLast ? V.castFinish : V.cast}
          </PrimaryButton>
        </div>
      </div>
    </>
  )
}