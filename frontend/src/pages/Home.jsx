import { Link } from 'react-router'
import Olumo from '../assets/svg/illustrations/olumo-line.svg?react'
import GateTracker from '../components/gate/GateTracker.jsx'
import ArchDraw from '../components/motion/ArchDraw.jsx'
import CountUp from '../components/motion/CountUp.jsx'
import ArchImage from '../components/ui/ArchImage.jsx'
import PageSection from '../components/ui/PageSection.jsx'
import PrimaryButton from '../components/ui/PrimaryButton.jsx'
import RuledList from '../components/ui/RuledList.jsx'
import RuledListItem from '../components/ui/RuledListItem.jsx'
import SecondaryButton from '../components/ui/SecondaryButton.jsx'
import useNews from '../hooks/useNews.js'
import usePageMeta from '../hooks/usePageMeta.js'
import usePhases from '../hooks/usePhases.js'
import { copy } from '../lib/copy.js'
import { daysBetween, longDateYear } from '../lib/dates.js'
import { CATEGORIES_COUNT, HONOURS_COUNT } from '../lib/facts.js'
import { GATES, buildGates, gateMeta } from '../lib/gates.js'
import { homeStatus } from '../lib/homeStatus.js'
import { ROUTES } from '../lib/routes.js'

function Action({ action }) {
  if (action.kind === 'primary') {
    return <PrimaryButton as={Link} to={action.to}>{action.label}</PrimaryButton>
  }
  if (action.kind === 'secondary') {
    return <SecondaryButton as={Link} to={action.to}>{action.label}</SecondaryButton>
  }
  return (
    <Link to={action.to} className="inline-flex min-h-12 items-center underline underline-offset-4">
      {action.label}
    </Link>
  )
}

export default function Home() {
  usePageMeta(copy.home.title, copy.home.description)
  const { data: phases, error } = usePhases()
  const { data: news } = useNews()

  const status = homeStatus(phases)
  const byKey = Object.fromEntries((phases ?? []).map((phase) => [phase.key, phase]))
  const voting = byKey.voting
  const votingDays = voting?.opens_at && voting?.closes_at ? daysBetween(voting.opens_at, voting.closes_at) : null
  const soft = byKey.info_site?.opens_at

  return (
    <>
      <PageSection tone="ink" divider={false}>
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-x-12">
          <div className="lg:col-start-1 lg:row-start-1">
            <p className="text-sm tracking-[0.16em] uppercase">
              <span className="font-numeral mr-3 text-base">2027</span>
              Gateway Excellence &amp; Governance Awards
            </p>
            <h1 className="font-heading mt-6 text-6xl leading-[0.95] md:text-8xl">
              Genesis to <em>Excellence</em>
            </h1>
          </div>

          <ArchDraw
            role="img"
            aria-label={copy.home.heroAlt}
            className="mx-auto w-64 text-gold md:w-80 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:w-full lg:max-w-md"
          >
            <Olumo aria-hidden="true" className="h-auto w-full" />
          </ArchDraw>

          <div className="lg:col-start-1 lg:row-start-2">
            <p className="text-xl">30 honours. One trusted vote. Abeokuta, April 2027.</p>
            <p className="mt-4 min-h-[3.2rem]">{status.line}</p>
            <div className="mt-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              {status.actions.map((action) => (
                <Action key={action.label} action={action} />
              ))}
            </div>
            {error && <p className="mt-6">{copy.home.error}</p>}
          </div>
        </div>
        <GateTracker gates={buildGates(phases)} label="The five gates" className="rule-t mt-14 pt-8" />
      </PageSection>

      <PageSection tone="ivory">
        <h2 className="font-heading text-4xl leading-tight md:text-5xl">
          <span className="font-numeral mr-4 text-2xl md:text-3xl">01</span>
          The five gates
        </h2>
        <RuledList ordered label="The five gates" className="mt-8">
          {GATES.map((gate, index) => (
            <RuledListItem
              key={gate.key}
              numeral={`0${index + 1}`}
              title={gate.name}
              meta={gateMeta(byKey[gate.key])}
              tag={byKey[gate.key]?.state === 'open' ? 'OPEN NOW' : undefined}
            >
              {gate.line}
            </RuledListItem>
          ))}
        </RuledList>
      </PageSection>

      <PageSection tone="paper">
        <div className="grid gap-10 md:grid-cols-3">
          {[
            [HONOURS_COUNT, 'Honours'],
            [CATEGORIES_COUNT, 'Categories'],
            [votingDays, 'Days of voting'],
          ].map(([value, caption]) => (
            <div key={caption}>
              {value === null ? (
                <span aria-hidden="true" className="font-numeral invisible text-7xl md:text-8xl">00</span>
              ) : (
                <CountUp value={value} className="font-numeral text-7xl md:text-8xl" />
              )}
              <p className="mt-2 text-sm tracking-[0.16em] uppercase">{caption}</p>
            </div>
          ))}
        </div>
        <p className="rule-t mt-12 max-w-2xl pt-8 text-lg">{copy.home.proof}</p>
      </PageSection>

      <PageSection tone="ink">
        <h2 className="font-heading text-4xl leading-tight md:text-5xl">The honours</h2>
        <p className="text-muted mt-4 max-w-2xl">
          Thirty honours across public service, social impact, business, industry and the creative economy.
        </p>
        <div className="mt-8 grid grid-cols-3 gap-4 md:gap-8">
          <ArchImage className="w-full" />
          <ArchImage className="w-full" />
          <ArchImage className="w-full" />
        </div>
        <Link
          to={ROUTES.honours}
          className="mt-8 inline-flex min-h-12 items-center underline decoration-gold decoration-1 underline-offset-4"
        >
          See all {HONOURS_COUNT} honours
        </Link>
      </PageSection>

      <PageSection tone="ivory">
        <h2 className="font-heading text-4xl leading-tight md:text-5xl">News</h2>
        {news && news.length > 0 && (
          <RuledList label="News" className="mt-8">
            {news.slice(0, 3).map((item) => (
              <RuledListItem
                key={item.slug}
                as={Link}
                to={`${ROUTES.news}/${item.slug}`}
                title={item.title}
                meta={longDateYear(item.published_at)}
              >
                <span className="underline" style={{ color: 'var(--band-fg)' }}>Read</span>
              </RuledListItem>
            ))}
          </RuledList>
        )}
        {news && news.length === 0 && soft && (
          <p className="text-muted mt-6 max-w-xl">
            No announcements yet. The first will follow the soft launch on {longDateYear(soft)}.
          </p>
        )}
      </PageSection>
    </>
  )
}