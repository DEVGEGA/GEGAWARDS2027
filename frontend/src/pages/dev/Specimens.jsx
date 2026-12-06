import GateTracker from '../../components/gate/GateTracker.jsx'
import StepArches from '../../components/gate/StepArches.jsx'
import PageSection from '../../components/ui/PageSection.jsx'
import PhaseBanner from '../../components/ui/PhaseBanner.jsx'
import PrimaryButton from '../../components/ui/PrimaryButton.jsx'
import SealMark from '../../components/ui/SealMark.jsx'
import SecondaryButton from '../../components/ui/SecondaryButton.jsx'
import FormSpecimens from './FormSpecimens.jsx'
import ListSpecimens from './ListSpecimens.jsx'
import MotionSpecimens from './MotionSpecimens.jsx'

// Specimen data only. The real pages get these from the API.
const NOMINATIONS_OPEN = [
  { key: 'nominations', label: 'Nominations', state: 'open', status: 'OPEN NOW' },
  { key: 'shortlist', label: 'Shortlist', state: 'upcoming', status: '23 Feb' },
  { key: 'jury', label: 'Jury', state: 'upcoming', status: '2 Mar' },
  { key: 'vote', label: 'Public Vote', state: 'upcoming', status: '17 Mar' },
  { key: 'results', label: 'Results', state: 'upcoming', status: 'April' },
]
const VOTING_OPEN = [
  { key: 'nominations', label: 'Nominations', state: 'closed', status: 'Closed' },
  { key: 'shortlist', label: 'Shortlist', state: 'closed', status: 'Closed' },
  { key: 'jury', label: 'Jury', state: 'closed', status: 'Closed' },
  { key: 'vote', label: 'Public Vote', state: 'open', status: 'OPEN NOW' },
  { key: 'results', label: 'Results', state: 'upcoming', status: 'April' },
]

function Label({ children }) {
  return <p className="text-muted text-sm tracking-[0.16em] uppercase">{children}</p>
}

function ButtonStates() {
  return (
    <div className="mt-6 flex flex-col items-start gap-4 md:flex-row">
      <PrimaryButton>Nominate someone</PrimaryButton>
      <PrimaryButton disabled>Opens 17 March</PrimaryButton>
      <PrimaryButton as="a" href="#top">As a link</PrimaryButton>
      <SecondaryButton>Share GEGA 2027</SecondaryButton>
      <SecondaryButton disabled>Not available</SecondaryButton>
    </div>
  )
}

export default function Specimens() {
  return (
    <>
      <PageSection tone="ink" divider={false}>
        <Label>01 Bands</Label>
        <h1 className="font-heading mt-4 text-4xl leading-tight md:text-6xl">
          Genesis to <em>Excellence</em>
        </h1>
        <p className="mt-4">Text on black is ivory.</p>
        <p className="text-muted mt-2">Secondary text is ivory at 65%.</p>
        <div className="rule-t mt-6 pt-4">Hairline rule at 15%</div>
        <ButtonStates />
      </PageSection>

      <PageSection tone="ivory">
        <Label>02 Ivory band, arch filled ivory</Label>
        <p className="mt-4">Text on ivory is black.</p>
        <p className="text-muted mt-2">Secondary text is black at 65%.</p>
        <div className="rule-t mt-6 pt-4">Hairline rule at 15%</div>
        <ButtonStates />
      </PageSection>

      <PageSection tone="paper">
        <Label>03 Paper band, arch filled paper</Label>
        <p className="mt-4">Ballot and form sheets use paper white.</p>
        <ButtonStates />
      </PageSection>

      <PageSection tone="ink">
        <Label>04 Gate tracker, nominations open</Label>
        <GateTracker gates={NOMINATIONS_OPEN} label="The five gates" className="mt-6" />
      </PageSection>

      <PageSection tone="ivory">
        <Label>05 Gate tracker, voting open (closed, open, upcoming)</Label>
        <GateTracker gates={VOTING_OPEN} label="The five gates" className="mt-6" />
      </PageSection>

      <PageSection tone="paper">
        <Label>06 Step arches and phase banners</Label>
        <div className="mt-6 flex flex-col gap-6">
          <StepArches current={1} label="Step 1 of 5" />
          <StepArches current={3} label="Step 3 of 5" />
          <StepArches current={5} label="Step 5 of 5" />
        </div>
        <div className="mt-8 flex flex-col gap-4">
          <PhaseBanner state="open" label="OPEN NOW">
            Nominations are open until 22 February. There is no entry fee.
          </PhaseBanner>
          <PhaseBanner state="upcoming" label="Opens 9 Feb">
            This section is not open yet. It opens on 9 February.
          </PhaseBanner>
          <PhaseBanner state="closed" label="Closed">
            Nominations closed on 22 February 2027. Thank you to everyone who took part.
          </PhaseBanner>
        </div>
      </PageSection>

      <PageSection tone="ink">
        <Label>07 Seal</Label>
        <div className="mt-6 flex items-center gap-8">
          <SealMark size={160} label="Seal" />
          <SealMark size={48} />
        </div>
      </PageSection>
      <FormSpecimens />
        <ListSpecimens />
        <MotionSpecimens />
        </>
  )
}