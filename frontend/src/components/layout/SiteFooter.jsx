import { Link } from 'react-router'
import wordmark from '../../assets/brand/gega-logo-full.webp'
import { ROUTES } from '../../lib/routes.js'
import PageSection from '../ui/PageSection.jsx'

const FOOTER_LINKS = [
  ['Contact', ROUTES.contact],
  ['Terms & Privacy', ROUTES.terms],
  ['Partners & Media', ROUTES.partners],
]

export default function SiteFooter() {
  return (
    <PageSection tone="ink" as="footer">
      <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
        <div>
          <img src={wordmark} alt="GEGA, Gateway Excellence and Governance Awards" width="220" height="80" className="h-20 w-auto" />
          <p className="text-muted mt-4 max-w-sm">Gateway Excellence &amp; Governance Awards, Abeokuta, Ogun State.</p>
        </div>
        <nav aria-label="Footer">
          <ul role="list">
            {FOOTER_LINKS.map(([label, to]) => (
              <li key={to}>
                <Link to={to} className="inline-flex min-h-12 items-center underline underline-offset-4">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="rule-t mt-10 pt-6">Results are published on awards night.</p>
      <p className="mt-2">
        <a href="mailto:hello@thegegawards.com" className="inline-flex min-h-12 items-center underline underline-offset-4">
          hello@thegegawards.com
        </a>
      </p>
      <p className="mt-1 flex flex-wrap gap-x-6">
        <span>@thegegawards</span>
        <a href="https://thegegawards.com" className="underline underline-offset-4">thegegawards.com</a>
      </p>
      <p className="text-muted">© 2027 GEGA. All rights reserved.</p>
      <p className="text-muted mt-2">This site uses only the cookies it needs to work and to keep your vote secure.</p>
    </PageSection>
  )
}