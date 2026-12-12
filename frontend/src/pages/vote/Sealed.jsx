import { useState } from 'react'
import { Link } from 'react-router'
import { api } from '../../api/client.js'
import SealStamp from '../../components/motion/SealStamp.jsx'
import PageSection from '../../components/ui/PageSection.jsx'
import PrimaryButton from '../../components/ui/PrimaryButton.jsx'
import ReferenceCard from '../../components/ui/ReferenceCard.jsx'
import RuledList from '../../components/ui/RuledList.jsx'
import RuledListItem from '../../components/ui/RuledListItem.jsx'
import SecondaryButton from '../../components/ui/SecondaryButton.jsx'
import usePhases from '../../hooks/usePhases.js'
import useResource from '../../hooks/useResource.js'
import { copy } from '../../lib/copy.js'
import { voteCopy as V } from '../../lib/copyVote.js'
import { dateTime } from '../../lib/dateTime.js'
import { lastDay, longDate } from '../../lib/dates.js'
import { ROUTES } from '../../lib/routes.js'
import GoldBurst from '../../components/fx/GoldBurst.jsx'

const focusOnMount = (element) => {
  if (element) element.focus()
}

// Shown when the ballot is complete, or when the voter chooses to finish for now.
export default function Sealed({ total, votedCount, onContinue }) {
  const { data: summary } = useResource('summary', api.getBallotSummary)
  const { data: phases } = usePhases()
  const [shared, setShared] = useState(false)

  const complete = votedCount === total
  const voting = phases?.find((phase) => phase.key === 'voting')

  async function share() {
    const data = { title: 'GEGA 2027', url: window.location.origin }
    try {
      if (navigator.share) {
        await navigator.share(data)
        return
      }
      await navigator.clipboard.writeText(data.url)
      setShared(true)
      setTimeout(() => setShared(false), 2000)
    } catch {
      // sharing was cancelled or is not available
    }
  }

  if (!complete) {
    return (
      <PageSection tone="ink" divider={false}>
        <h1
          ref={focusOnMount}
          tabIndex={-1}
          className="font-heading text-5xl leading-tight focus:outline-none md:text-7xl"
        >
          {V.partial.heading}
        </h1>
        <p className="mt-4 max-w-2xl text-lg">
          {V.partial.text(votedCount, voting?.closes_at ? longDate(lastDay(voting.closes_at)) : '')}
        </p>
        <PrimaryButton className="mt-8" onClick={onContinue}>
          {V.continueVoting}
        </PrimaryButton>
      </PageSection>
    )
  }

  return (
    <>
      <PageSection tone="ink" divider={false}>
        <GoldBurst />
        <SealStamp size={160} />
        <h1
          ref={focusOnMount}
          tabIndex={-1}
          className="font-heading mt-8 text-5xl leading-tight focus:outline-none md:text-7xl"
        >
          {V.done.heading}
        </h1>
        <p className="mt-4 max-w-2xl text-lg">{V.done.text}</p>
      </PageSection>

      <PageSection tone="paper">
        {summary ? (
          <ReferenceCard label={V.done.refLabel} code={summary.reference} className="max-w-2xl" />
        ) : (
          <div className="min-h-[10rem]" />
        )}
        <RuledList label={V.done.heading} className="mt-8 max-w-2xl">
          <RuledListItem title={V.done.all} />
          <RuledListItem title={V.done.tallies} />
        </RuledList>
        {summary?.recorded_at && (
          <p className="text-muted mt-4 text-sm tracking-[0.16em] uppercase">
            {V.done.recordedAt(dateTime(summary.recorded_at))}
          </p>
        )}
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <PrimaryButton as={Link} to={ROUTES.home}>
            {V.done.home}
          </PrimaryButton>
          <SecondaryButton onClick={share}>{shared ? copy.ui.copied : V.done.share}</SecondaryButton>
        </div>
      </PageSection>
    </>
  )
}