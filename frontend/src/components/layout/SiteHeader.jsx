import { useRef, useState } from 'react'
import { Link, NavLink } from 'react-router'
import wordmark from '../../assets/brand/gega-mark-white.webp'
import CloseIcon from '../../assets/svg/icons/icon-close.svg?react'
import MenuIcon from '../../assets/svg/icons/icon-menu.svg?react'
import useNews from '../../hooks/useNews.js'
import usePhases from '../../hooks/usePhases.js'
import { currentStage, menuAction } from '../../lib/homeStatus.js'
import { MENU, ROUTES } from '../../lib/routes.js'
import RuledList from '../ui/RuledList.jsx'
import RuledListItem from '../ui/RuledListItem.jsx'
import SecondaryButton from '../ui/SecondaryButton.jsx'

// Top bar: logo, the phase button, and the menu. Below 1280px the menu opens
// as a list under the bar; from 1280px the links sit in the bar.
export default function SiteHeader() {
  const { data: phases } = usePhases()
  const [open, setOpen] = useState(false)
  const toggleRef = useRef(null)
  const action = menuAction(currentStage(phases))
  const { data: news } = useNews()
  // News stays out of the menu until there is a story.
  const menu = MENU.filter(([, to]) => to !== ROUTES.news || news?.length > 0)

  function handleKeyDown(event) {
    if (event.key === 'Escape' && open) {
      setOpen(false)
      toggleRef.current?.focus()
    }
  }

  return (
    <header data-tone="ink" onKeyDown={handleKeyDown}>
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-5 py-3 md:px-8">
        <Link to={ROUTES.home} className="block shrink-0">
          <img src={wordmark} alt="GEGA 2027" width="148" height="36" className="h-9 w-auto" />
        </Link>

        <nav aria-label="Main" className="hidden xl:block">
          <ul role="list" className="flex gap-4 whitespace-nowrap">
            {menu.map(([label, to]) => (
              <li key={to}>
                <NavLink to={to} className="inline-flex min-h-12 items-center underline-offset-4 hover:underline aria-[current=page]:underline">
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          {phases && (
            <SecondaryButton as={Link} to={action.to} className="whitespace-nowrap px-4">
              {action.label}
            </SecondaryButton>
          )}
          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((value) => !value)}
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center xl:hidden"
          >
            {open ? <CloseIcon aria-hidden="true" className="h-6 w-6" /> : <MenuIcon aria-hidden="true" className="h-6 w-6" />}
            <span className="sr-only">Menu</span>
          </button>
        </div>
      </div>

      {open && (
        <nav id="site-menu" aria-label="Main" className="xl:hidden">
          <div className="mx-auto w-full max-w-6xl px-5 pb-6 md:px-8">
            <RuledList>
              {menu.map(([label, to]) => (
                <RuledListItem key={to} as={NavLink} to={to} title={label} onClick={() => setOpen(false)} />
              ))}
            </RuledList>
          </div>
        </nav>
      )}
    </header>
  )
}