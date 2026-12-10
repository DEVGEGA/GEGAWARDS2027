import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import Layout from './components/layout/Layout.jsx'
import PhasesProvider from './hooks/PhasesProvider.jsx'

// Read here, in full, so the build can see it is false on the real site and
// drops the demo and review code completely.
const MOCKS = import.meta.env.VITE_USE_MOCKS === 'true'

const Home = lazy(() => import('./pages/Home.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))
const Nominate = lazy(() => import('./pages/Nominate.jsx'))
const Vote = lazy(() => import('./pages/Vote.jsx'))
const Info = lazy(() => import('./pages/Info.jsx'))
const Live = lazy(() => import('./pages/Live.jsx'))
const DevComponents = MOCKS ? lazy(() => import('./pages/dev/DevComponents.jsx')) : null
const Specimens = MOCKS ? lazy(() => import('./pages/dev/Specimens.jsx')) : null
const DemoMode = MOCKS ? lazy(() => import('./components/dev/DemoMode.jsx')) : null

export default function App() {
  return (
    <PhasesProvider>
      <Suspense fallback={null}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/nominate" element={<Nominate />} />
            <Route path="/vote" element={<Vote />} />
            <Route path="/about" element={<Info page="about" />} />
<Route path="/honours" element={<Info page="honours" />} />
<Route path="/how-winners-are-chosen" element={<Info page="how" />} />
            <Route path="/faq" element={<Info page="faq" />} />
            <Route path="/terms-and-privacy" element={<Info page="terms" />} />
            <Route path="/partners-and-media" element={<Info page="partners" />} />
            <Route path="/contact" element={<Live page="contact" />} />
<Route path="/news" element={<Live page="news" />} />
<Route path="/news/:slug" element={<Live page="article" />} />
<Route path="/nominees" element={<Live page="nominees" />} />
<Route path="/results" element={<Live page="results" />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          {MOCKS && (
            <>
              <Route path="/dev/components" element={<DevComponents />} />
              <Route path="/dev/components/specimens" element={<Specimens />} />
            </>
          )}
        </Routes>
        {DemoMode && <DemoMode />}
      </Suspense>
    </PhasesProvider>
  )
}
