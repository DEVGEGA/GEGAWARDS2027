import PageSection from '../components/ui/PageSection.jsx'
import usePageMeta from '../hooks/usePageMeta.js'
import usePhases from '../hooks/usePhases.js'
import { copy } from '../lib/copy.js'
import { voteCopy as V } from '../lib/copyVote.js'
import { dateRange, longDateYear } from '../lib/dates.js'
import VoteFlow from './vote/VoteFlow.jsx'

export default function Vote() {
  usePageMeta(V.title, V.description)
  const { data: phases, error } = usePhases()
  const voting = phases?.find((phase) => phase.key === 'voting')

  if (error) {
    return (
      <PageSection tone="ivory" divider={false}>
        <p>{copy.errors.generic}</p>
      </PageSection>
    )
  }

  if (!voting) {
    return (
      <PageSection tone="ivory" divider={false}>
        <div className="min-h-[24rem]" />
      </PageSection>
    )
  }

  if (voting.state !== 'open') {
    const upcoming = voting.state === 'upcoming'
    return (
      <PageSection tone="ivory" divider={false}>
        <h1 className="font-heading text-4xl leading-tight md:text-6xl">
          {upcoming ? V.before(longDateYear(voting.opens_at)) : V.closed}
        </h1>
        <p className="text-muted mt-4 text-sm tracking-[0.16em] uppercase">
          {dateRange(voting.opens_at, voting.closes_at)}
        </p>
      </PageSection>
    )
  }

  return <VoteFlow />
}