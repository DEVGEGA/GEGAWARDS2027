import { Link } from 'react-router'
import SealStamp from '../../components/motion/SealStamp.jsx'
import PageSection from '../../components/ui/PageSection.jsx'
import PrimaryButton from '../../components/ui/PrimaryButton.jsx'
import ReferenceCard from '../../components/ui/ReferenceCard.jsx'
import { copy } from '../../lib/copy.js'
import { ROUTES } from '../../lib/routes.js'
import GoldBurst from '../../components/fx/GoldBurst.jsx'

const T = copy.nominate.confirmation

const focusOnMount = (element) => {
  if (element) element.focus()
}

export default function Confirmation({ reference, onAnother }) {
  return (
    <>
      <PageSection tone="ink" divider={false}>
        <GoldBurst />
        <SealStamp size={64} />
        <h1
          ref={focusOnMount}
          tabIndex={-1}
          className="font-heading mt-6 text-5xl leading-tight focus:outline-none md:text-7xl"
        >
          {T.heading}
        </h1>
      </PageSection>
      <PageSection tone="ivory">
        <ReferenceCard label={T.label} code={reference} className="max-w-2xl" />
        <p className="mt-6 max-w-2xl">{T.text}</p>
        <div className="mt-8 flex flex-wrap items-center gap-6">
          <PrimaryButton onClick={onAnother}>{T.another}</PrimaryButton>
          <Link to={ROUTES.home} className="inline-flex min-h-12 items-center underline underline-offset-4">
            {T.home}
          </Link>
        </div>
      </PageSection>
    </>
  )
}