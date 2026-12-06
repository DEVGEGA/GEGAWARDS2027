import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import { SHOW_DEV_PAGES, USE_MOCKS } from './lib/config.js'

const Home = lazy(() => import('./pages/Home.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))
const DevComponents = lazy(() => import('./pages/dev/DevComponents.jsx'))
const Specimens = lazy(() => import('./pages/dev/Specimens.jsx'))
const DemoMode = USE_MOCKS ? lazy(() => import('./components/dev/DemoMode.jsx')) : null

export default function App() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<Home />} />
        {SHOW_DEV_PAGES && (
          <>
            <Route path="/dev/components" element={<DevComponents />} />
            <Route path="/dev/components/specimens" element={<Specimens />} />
          </>
        )}
        <Route path="*" element={<NotFound />} />
      </Routes>
      {DemoMode && <DemoMode />}
    </Suspense>
  )
}