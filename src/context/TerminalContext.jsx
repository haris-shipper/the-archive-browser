import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const Ctx = createContext({ isTerminal: false, toggle: () => {} })

function isMobileDevice() { return window.innerWidth < 768 }

export function TerminalProvider({ children }) {
  const [isTerminal, setIsTerminal] = useState(
    () => !isMobileDevice() && localStorage.getItem('archive_mode') === 'terminal'
  )

  const toggle = useCallback(() => {
    if (isMobileDevice()) return  // terminal disabled on mobile
    setIsTerminal(v => {
      const next = !v
      localStorage.setItem('archive_mode', next ? 'terminal' : 'normal')
      return next
    })
  }, [])

  // Global T shortcut
  useEffect(() => {
    const onKey = e => {
      if ((e.key === 't' || e.key === 'T') &&
          !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
        toggle()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggle])

  return <Ctx.Provider value={{ isTerminal, toggle }}>{children}</Ctx.Provider>
}

export const useTerminal = () => useContext(Ctx)
