import { Link } from 'react-router'
import PageSection from '../components/ui/PageSection.jsx'
import PrimaryButton from '../components/ui/PrimaryButton.jsx'

export default function NotFound() {
  return (
    <PageSection tone="ink" divider={false}>
      <p className="font-heading text-3xl leading-tight">This page could not be found.</p>
      <PrimaryButton as={Link} to="/" className="mt-8">
        Return to home
      </PrimaryButton>
    </PageSection>
  )
}