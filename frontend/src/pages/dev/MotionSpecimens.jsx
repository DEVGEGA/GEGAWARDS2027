import { useState } from 'react'
import Olumo from '../../assets/svg/illustrations/olumo-line.svg?react'
import GateArch from '../../components/gate/GateArch.jsx'
import StepArches from '../../components/gate/StepArches.jsx'
import ArchDraw from '../../components/motion/ArchDraw.jsx'
import CountUp from '../../components/motion/CountUp.jsx'
import FadeUp from '../../components/motion/FadeUp.jsx'
import SealStamp from '../../components/motion/SealStamp.jsx'
import StepTransition from '../../components/motion/StepTransition.jsx'
import { Stagger, StaggerItem } from '../../components/motion/Stagger.jsx'
import PageSection from '../../components/ui/PageSection.jsx'
import PrimaryButton from '../../components/ui/PrimaryButton.jsx'
import SecondaryButton from '../../components/ui/SecondaryButton.jsx'

const STEPS = ['Category', 'Nominee', 'Reasons', 'Nominator', 'Verify and submit']

function Label({ children }) {
  return <p className="text-muted text-sm tracking-[0.16em] uppercase">{children}</p>
}

export default function MotionSpecimens() {
  const [run, setRun] = useState(0)
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(1)
  const [direction, setDirection] = useState(1)
  const [stampRun, setStampRun] = useState(0)

  function go(delta) {
    setDirection(delta)
    setStep((current) => current + delta)
  }

  return (
    <>
      <PageSection tone="ivory">
        <Label>14 Motion: reveal, stagger, count-up and draw</Label>
        <SecondaryButton className="mt-4" onClick={() => setRun((n) => n + 1)}>
          Replay
        </SecondaryButton>
        <div key={run} className="mt-8 grid gap-10 md:grid-cols-2">
          <div>
            <FadeUp>
              <p className="font-heading text-3xl leading-tight">Reveal plays once</p>
            </FadeUp>
            <Stagger className="mt-6">
              {['First row', 'Second row', 'Third row'].map((text) => (
                <StaggerItem key={text} className="rule-b py-3">
                  {text}
                </StaggerItem>
              ))}
            </Stagger>
            <div className="mt-8 flex flex-wrap gap-8">
              <div>
                <CountUp value={30} className="font-numeral text-5xl" />
                <p className="text-sm tracking-[0.16em] uppercase">Honours</p>
              </div>
              <div>
                <CountUp value={20} className="font-numeral text-5xl" />
                <p className="text-sm tracking-[0.16em] uppercase">Categories</p>
              </div>
              <div>
                <CountUp value={23} className="font-numeral text-5xl" />
                <p className="text-sm tracking-[0.16em] uppercase">Days of voting</p>
              </div>
            </div>
          </div>
          <ArchDraw className="mx-auto w-56 md:w-64">
            <Olumo className="h-auto w-full" />
          </ArchDraw>
        </div>
      </PageSection>

      <PageSection tone="paper">
        <Label>15 Motion: gate flip, form steps and seal stamp</Label>
        <div className="mt-6 grid gap-10 md:grid-cols-3">
          <div>
            <GateArch
              state={open ? 'open' : 'upcoming'}
              numeral="01"
              label="Nominations"
              status={open ? 'OPEN NOW' : 'Opens 9 Feb'}
            />
            <SecondaryButton className="mt-4" onClick={() => setOpen((value) => !value)}>
              Switch state
            </SecondaryButton>
          </div>
          <div>
            <StepArches current={step} label={`Step ${step} of 5`} />
            <StepTransition stepKey={step} direction={direction} className="mt-4 min-h-16">
              <h3 className="font-heading text-2xl leading-tight">{STEPS[step - 1]}</h3>
            </StepTransition>
            <div className="mt-4 flex gap-3">
              <SecondaryButton disabled={step === 1} onClick={() => go(-1)}>
                Back
              </SecondaryButton>
              <PrimaryButton disabled={step === 5} onClick={() => go(1)}>
                Continue
              </PrimaryButton>
            </div>
          </div>
          <div>
            <SealStamp key={stampRun} size={120} label="Seal" />
            <SecondaryButton className="mt-4" onClick={() => setStampRun((n) => n + 1)}>
              Replay stamp
            </SecondaryButton>
          </div>
        </div>
      </PageSection>
    </>
  )
}