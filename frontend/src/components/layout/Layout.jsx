import { Outlet, useLocation } from 'react-router'
import ScrollFx from '../fx/ScrollFx.jsx'
import Spotlight from '../fx/Spotlight.jsx'
import SiteFooter from './SiteFooter.jsx'
import SiteHeader from './SiteHeader.jsx'

export default function Layout() {
  const { pathname } = useLocation()
  const still = pathname === '/' || pathname === '/vote'
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-gold focus:px-4 focus:py-3 focus:text-ink"
      >
        Skip to content
      </a>
      <ScrollFx />
      <SiteHeader />
      <main id="main">
        <div key={pathname} className={still ? undefined : 'page-in'}>
          <Outlet />
        </div>
      </main>
      <SiteFooter />
      <Spotlight />
    </>
  )
}