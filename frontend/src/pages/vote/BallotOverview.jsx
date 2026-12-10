import PageSection from '../../components/ui/PageSection.jsx'
import PrimaryButton from '../../components/ui/PrimaryButton.jsx'
import RuledList from '../../components/ui/RuledList.jsx'
import RuledListItem from '../../components/ui/RuledListItem.jsx'
import { voteCopy as V } from '../../lib/copyVote.js'

const focusOnMount = (element) => {
  if (element) element.focus()
}

export default function BallotOverview({ ballot, votedCount, notice, onOpen, onContinue, onFinish }) {
  const total = ballot.categories.length
  return (
    <>
      <PageSection tone="ink" divider={false}>
        <h1
          ref={focusOnMount}
          tabIndex={-1}
          className="font-heading text-5xl leading-tight focus:outline-none md:text-7xl"
        >
          {V.ballotHeading}
        </h1>
        <p className="font-numeral mt-4 text-xl">{V.voted(votedCount)}</p>
        {notice && (
          <p aria-hidden="true" className="mt-4">
            {notice}
          </p>
        )}
        <div className="mt-8 flex flex-wrap items-center gap-6">
          {votedCount < total && <PrimaryButton onClick={onContinue}>{V.continueVoting}</PrimaryButton>}
          {votedCount > 0 && votedCount < total && (
            <button
              type="button"
              onClick={onFinish}
              className="inline-flex min-h-12 items-center underline underline-offset-4"
            >
              {V.finishForNow}
            </button>
          )}
          {votedCount === total && (
            <PrimaryButton onClick={onFinish}>{V.done.heading}</PrimaryButton>
          )}
        </div>
      </PageSection>

      <PageSection tone="ivory">
        <RuledList label={V.ballotHeading}>
          {ballot.categories.map((category, index) => (
            <RuledListItem
              key={category.id}
              as={category.voted ? 'div' : 'button'}
              onClick={category.voted ? undefined : () => onOpen(category.id)}
              numeral={String(index + 1).padStart(2, '0')}
              title={category.name}
              mark={category.voted ? 'done' : 'todo'}
              markLabel={category.voted ? V.rowVoted : V.rowNotYet}
            />
          ))}
        </RuledList>
      </PageSection>
    </>
  )
}