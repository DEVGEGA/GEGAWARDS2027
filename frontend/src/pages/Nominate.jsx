import { useState } from 'react'
import NominationFlow from './nominate/NominationFlow.jsx'
import Confirmation from './nominate/Confirmation.jsx'
import PageSection from '../components/ui/PageSection.jsx'
import PrimaryButton from '../components/ui/PrimaryButton.jsx'
import usePageMeta from '../hooks/usePageMeta.js'
import usePhases from '../hooks/usePhases.js'
import { copy } from '../lib/copy.js'
import { T as nominateCopy } from '../lib/copyNominate.js'
import { lastDay, longDate, longDateYear } from '../lib/dates.js'

const T = nominateCopy

function Checklist() {
  return (
    <>
      <h2 className="font-heading mt-10 text-2xl leading-tight md:text-3xl">{T.checklistHeading}</h2>
      <ul role="list" className="mt-4 list-disc pl-6">
        {T.checklist.map((item) => (
          <li key={item} className="py-1">
            {item}
          </li>
        ))}
      </ul>
      <p className="mt-6 font-bold">{T.note}</p>
    </>
  )
}

export default function Nominate() {
  usePageMeta(T.title, T.description)
  const { data: phases, error } = usePhases()
  const [started, setStarted] = useState(false)
  const [reference, setReference] = useState(null)

  const nominations = phases?.find((phase) => phase.key === 'nominations')

  if (reference) {
    return (
      <Confirmation
        reference={reference}
        onAnother={() => {
          setReference(null)
          setStarted(true)
        }}
      />
    )
  }

  if (error) {
    return (
      <PageSection tone="ivory" divider={false}>
        <p>{copy.errors.generic}</p>
      </PageSection>
    )
  }

  if (!nominations) {
    return (
      <PageSection tone="ivory" divider={false}>
        <div className="min-h-[24rem]" />
      </PageSection>
    )
  }

  if (nominations.state === 'closed') {
    return (
      <PageSection tone="ivory" divider={false}>
        <h1 className="font-heading text-4xl leading-tight md:text-6xl">
          Nominations closed on {longDateYear(lastDay(nominations.closes_at))}.
        </h1>
        <p className="mt-4 max-w-2xl text-lg">{T.closedThanks}</p>
      </PageSection>
    )
  }

  if (nominations.state === 'upcoming') {
    return (
      <PageSection tone="ivory" divider={false}>
        <h1 className="font-heading text-4xl leading-tight md:text-6xl">
          Nominations open on {longDateYear(nominations.opens_at)}.
        </h1>
        <p className="mt-4 max-w-2xl text-lg">{T.beforeText}</p><p className="mt-3 max-w-2xl">Nominations run from 00:00 on {longDate(nominations.opens_at)} to 23:59 on {longDate(lastDay(nominations.closes_at))}, WAT.</p>
        <Checklist />
      </PageSection>
    )
  }

  if (started) return <NominationFlow onDone={setReference} />

  return (
    <PageSection tone="ivory" divider={false}>
      <h1 className="font-heading text-4xl leading-tight md:text-6xl">{T.heading}</h1>
      <p className="mt-4 max-w-2xl text-lg">{T.intro}</p><p className="mt-3 max-w-2xl">Nominations run from 00:00 on {longDate(nominations.opens_at)} to 23:59 on {longDate(lastDay(nominations.closes_at))}, WAT.</p>
      <Checklist />
      <PrimaryButton className="mt-8" onClick={() => setStarted(true)}>
        {T.start}
      </PrimaryButton>
    </PageSection>
  )
}