import { useState } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { useTerminal } from '../context/TerminalContext.jsx'
import { useMobile } from '../hooks/useMobile.js'

const LINKS = [
  { to: '/stamps',      label: 'Stamps',       count: '450+' },
  { to: '/posters',     label: 'Posters',       count: '80+' },
  { to: '/nypl',        label: 'Book Jackets',  count: '200' },
  { to: '/hq',          label: 'Headquarters',  count: '4 cos.' },
  { to: '/storefronts', label: 'Storefronts',   count: '425' },
  { to: '/industrial',  label: 'Industrial',    count: '200+' },
]

const SERIF = 'Cheltenham, "ITC Cheltenham", "Playfair Display", Georgia, serif'
const MONO  = '"IBM Plex Mono", monospace'

// ─── Prev/next arrow link ──────────────────────────────────────────────────────
function NavArrow({ link, dir }) {
  const [hov, setHov] = useState(false)
  if (!link) return <div style={{ flex: 1 }} />

  return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: dir === 'next' ? 'flex-end' : 'flex-start' }}>
      <Link
        to={link.to}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}
      >
        {dir === 'prev' && (
          <span style={{
            fontFamily: MONO, fontSize: 10,
            color: hov ? 'var(--text-muted)' : 'var(--text-dim)',
            transition: 'color 0.15s, transform 0.15s',
            transform: hov ? 'translateX(-2px)' : 'translateX(0)',
            display: 'inline-block', lineHeight: 1,
          }}>←</span>
        )}
        <div>
          <p style={{
            fontFamily: MONO, fontSize: 7, letterSpacing: '0.1em',
            color: hov ? 'var(--text-dim)' : 'var(--border)',
            textTransform: 'uppercase', margin: '0 0 3px',
            transition: 'color 0.15s',
          }}>
            {dir === 'prev' ? 'Previous' : 'Next'}
          </p>
          <p style={{
            fontFamily: SERIF, fontSize: 13, fontWeight: 400,
            color: hov ? 'var(--text-primary)' : 'var(--text-muted)',
            letterSpacing: '-0.01em', margin: 0, lineHeight: 1,
            transition: 'color 0.15s',
          }}>
            {link.label}
          </p>
        </div>
        {dir === 'next' && (
          <span style={{
            fontFamily: MONO, fontSize: 10,
            color: hov ? 'var(--text-muted)' : 'var(--text-dim)',
            transition: 'color 0.15s, transform 0.15s',
            transform: hov ? 'translateX(2px)' : 'translateX(0)',
            display: 'inline-block', lineHeight: 1,
          }}>→</span>
        )}
      </Link>
    </div>
  )
}

// ─── Nav ──────────────────────────────────────────────────────────────────────
export default function Nav() {
  const { isTerminal, toggle } = useTerminal()
  const isMobile = useMobile()
  const location = useLocation()

  // Mobile: MobileSwipeView has its own top bar; MobileHome has no nav
  if (isMobile) return null

  const activeIdx = LINKS.findIndex(l => l.to === location.pathname)
  const prev = activeIdx > 0 ? LINKS[activeIdx - 1] : null
  const next = activeIdx >= 0 && activeIdx < LINKS.length - 1 ? LINKS[activeIdx + 1] : null

  // Terminal — compact horizontal strip, phosphor green
  if (isTerminal) {
    return (
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
        display: 'flex', alignItems: 'center',
        padding: '0 20px', height: 40,
        borderBottom: '1px solid #1e3410', background: '#000',
      }}>
        <NavLink to="/" style={{ textDecoration: 'none', marginRight: 28 }}>
          <span style={{ fontFamily: MONO, fontSize: 9, color: '#a0e060', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
            THE ARCHIVE BROWSER
          </span>
        </NavLink>
        <div style={{ display: 'flex', gap: 0, flex: 1 }}>
          {LINKS.map(({ to, label }) => (
            <NavLink key={to} to={to}
              style={({ isActive }) => ({
                fontFamily: MONO, fontSize: 7.5, letterSpacing: '0.1em',
                textTransform: 'uppercase', textDecoration: 'none',
                color: isActive ? '#000' : '#507830',
                background: isActive ? '#a0e060' : 'transparent',
                padding: '0 12px', height: 40,
                display: 'flex', alignItems: 'center',
                borderRight: '1px solid #1e3410',
              })}
            >{label}</NavLink>
          ))}
        </div>
        <button onClick={toggle} style={{
          fontFamily: MONO, fontSize: 8, letterSpacing: '0.1em',
          color: '#000', background: '#a0e060', border: 'none',
          padding: '3px 12px', cursor: 'pointer',
        }}>[NORM]</button>
      </nav>
    )
  }

  // Normal mode
  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
      display: 'flex', alignItems: 'center',
      padding: '0 28px', height: 57,
      borderBottom: '1px solid var(--border)',
      background: 'var(--bg)',
    }}>
      {/* Left: prev collection */}
      <NavArrow link={prev} dir="prev" />

      {/* Center: wordmark + position */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flexShrink: 0 }}>
        <NavLink to="/" style={{ textDecoration: 'none' }}>
          <span style={{
            fontFamily: SERIF, fontSize: 13, fontWeight: 400,
            color: 'var(--text-primary)', letterSpacing: '-0.015em', whiteSpace: 'nowrap',
          }}>
            The Archive Browser
          </span>
        </NavLink>
        {activeIdx >= 0 && (
          <span style={{
            fontFamily: MONO, fontSize: 6.5, letterSpacing: '0.14em',
            color: 'var(--border)', textTransform: 'uppercase',
          }}>
            {String(activeIdx + 1).padStart(2, '0')} / {String(LINKS.length).padStart(2, '0')}
          </span>
        )}
      </div>

      {/* Right: next collection + TERM */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 20 }}>
        {next && (
          <NavArrow link={next} dir="next" />
        )}
        {!next && <div style={{ flex: 1 }} />}
        <button onClick={toggle} style={{
          fontFamily: MONO, fontSize: 8, letterSpacing: '0.08em',
          color: 'var(--text-dim)', background: 'none',
          border: '1px solid var(--border)',
          padding: '3px 8px', cursor: 'pointer', flexShrink: 0,
        }}>[TERM]</button>
      </div>
    </nav>
  )
}
