import { NavLink } from 'react-router-dom'
import { useTerminal } from '../context/TerminalContext.jsx'

const LINKS = [
  { to: '/stamps',  label: 'Stamps' },
  { to: '/posters', label: 'Posters' },
  { to: '/nypl',    label: 'Book Jackets' },
]

export default function Nav() {
  const { isTerminal, toggle } = useTerminal()

  if (isTerminal) {
    return (
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
        display: 'flex', alignItems: 'center',
        padding: '0 24px',
        height: 42,
        borderBottom: '1px solid #fff',
        background: '#000',
      }}>
        {/* Left: wordmark */}
        <NavLink to="/" style={{ textDecoration: 'none', marginRight: 40 }}>
          <span style={{
            fontFamily: '"IBM Plex Mono", monospace',
            fontSize: 10,
            fontWeight: 400,
            color: '#fff',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}>
            THE ARCHIVE BROWSER
          </span>
        </NavLink>

        {/* Center: nav links */}
        <div style={{ display: 'flex', gap: 0, flex: 1 }}>
          {LINKS.map(({ to, label }) => (
            <NavLink
              key={to} to={to}
              style={({ isActive }) => ({
                fontFamily: '"IBM Plex Mono", monospace', fontSize: 9,
                letterSpacing: '0.08em', textTransform: 'uppercase',
                textDecoration: 'none',
                color: isActive ? '#000' : '#fff',
                background: isActive ? '#fff' : 'transparent',
                padding: '0 14px',
                height: 42,
                display: 'flex', alignItems: 'center',
                borderRight: '1px solid rgba(255,255,255,0.2)',
              })}
            >
              {label}
            </NavLink>
          ))}
        </div>

        {/* Right: toggle */}
        <button
          onClick={toggle}
          style={{
            fontFamily: '"IBM Plex Mono", monospace', fontSize: 9,
            letterSpacing: '0.1em', textTransform: 'uppercase',
            color: '#000', background: '#fff',
            border: 'none', padding: '4px 12px',
            cursor: 'pointer',
          }}
        >
          [NORM]
        </button>
      </nav>
    )
  }

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
      display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
      padding: '18px 32px',
      borderBottom: '1px solid var(--border)',
      background: 'var(--bg)',
    }}>

      {/* Wordmark — centred absolutely so links don't push it off */}
      <NavLink
        to="/"
        style={{
          position: 'absolute', left: '50%', transform: 'translateX(-50%)',
          textDecoration: 'none',
        }}
      >
        <span style={{
          fontFamily: 'Cheltenham, "ITC Cheltenham", "Playfair Display", Georgia, serif',
          fontSize: 13,
          fontWeight: 400,
          color: 'var(--text-primary)',
          letterSpacing: '-0.015em',
          whiteSpace: 'nowrap',
        }}>
          The Archive Browser
        </span>
      </NavLink>

      {/* Right side: collection links + toggle */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
        {LINKS.map(({ to, label }) => (
          <NavLink
            key={to} to={to}
            style={({ isActive }) => ({
              fontFamily: 'var(--font-mono)', fontSize: 9,
              letterSpacing: '0.08em', textTransform: 'uppercase',
              textDecoration: 'none',
              color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
              paddingBottom: 2,
              borderBottom: isActive ? '1px solid var(--text-muted)' : '1px solid transparent',
            })}
          >
            {label}
          </NavLink>
        ))}

        <button
          onClick={toggle}
          style={{
            fontFamily: 'var(--font-mono)', fontSize: 9,
            letterSpacing: '0.08em', textTransform: 'uppercase',
            color: 'var(--text-dim)',
            background: 'none', border: '1px solid var(--border)',
            padding: '3px 8px',
            cursor: 'pointer',
          }}
        >
          [TERM]
        </button>
      </div>
    </nav>
  )
}
