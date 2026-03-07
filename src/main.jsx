import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import Home from './pages/Home.jsx'
import Stamps from './pages/Stamps.jsx'
import Posters from './pages/Posters.jsx'
import Nypl from './pages/Nypl.jsx'
import Hq from './pages/Hq.jsx'
import Storefronts from './pages/Storefronts.jsx'
import Industrial from './pages/Industrial.jsx'
import { TerminalProvider } from './context/TerminalContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <TerminalProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/stamps" element={<Stamps />} />
          <Route path="/posters" element={<Posters />} />
          <Route path="/nypl" element={<Nypl />} />
          <Route path="/hq" element={<Hq />} />
          <Route path="/storefronts" element={<Storefronts />} />
          <Route path="/industrial" element={<Industrial />} />
        </Routes>
      </BrowserRouter>
    </TerminalProvider>
  </StrictMode>,
)
