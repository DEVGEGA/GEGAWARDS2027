import GateTracker from '../components/gate/GateTracker.jsx'
import PageSection from '../components/ui/PageSection.jsx'
import usePhases from '../hooks/usePhases.js'
import { buildGates } from '../lib/gates.js'

export default function Home() {
  const { data: phases, error } = usePhases()

  return (
    <PageSection tone="ink" divider={false} as="main">
      <p className="font-numeral text-2xl">GEGA 2027</p>
      <p className="mt-6 text-sm tracking-[0.16em] uppercase">Gateway Excellence &amp; Governance Awards</p>
      <h1 className="font-heading mt-4 text-5xl leading-tight">
        Genesis to <em>Excellence</em>
      </h1>
      <p className="mt-6">30 honours. One trusted vote. Abeokuta, April 2027.</p>
      <GateTracker gates={buildGates(phases)} label="The five gates" className="mt-12" />
      {error && <p className="mt-6">Something went wrong on our side. Please try again in a moment.</p>}
    </PageSection>
  )
}