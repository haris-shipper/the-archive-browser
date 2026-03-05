import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import Home from './pages/Home.jsx'
import Stamps from './pages/Stamps.jsx'
import Posters from './pages/Posters.jsx'
import Nypl from './pages/Nypl.jsx'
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
        </Routes>
      </BrowserRouter>
    </TerminalProvider>
  </StrictMode>,
)
