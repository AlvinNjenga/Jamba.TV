import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'
import '@fontsource/barlow-condensed/700.css'
import '@fontsource-variable/dm-sans'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { Live } from './pages/Live'
import { NotFound, ProgrammePage } from './pages/Programme'
import './styles.css'
import { CmsProvider } from './content/CmsContent'

function RedirectHome() {
  const { search, hash } = useLocation()
  return <Navigate to={{ pathname: '/', search, hash }} replace />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CmsProvider><BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="homepage-1" element={<RedirectHome />} />
          <Route path="homepage-2" element={<RedirectHome />} />
          <Route path="programmes/:slug" element={<ProgrammePage />} />
          <Route path="live" element={<Live />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter></CmsProvider>
  </StrictMode>,
)
