import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useTerminal } from '../context/TerminalContext.jsx'
import Nav from '../components/Nav.jsx'

// ─── Collections ───────────────────────────────────────────────────────────────
const COLLECTIONS = [
  {
    key: 'stamps', to: '/stamps', label: 'Stamps', count: '150',
    ids: [
      '02348wRzWvWN', '03348wRzWvWM', '019EBwjWsCaYF', '03347Tgmc81e',
      '02348wRzWvS4', '019EBwErqB4nh', '019EBwErqAjcQ', '019EBwErqC5Jx',
      '019EBwErqAjJg', '019EBwErqB51u', '019EBwErqB56P', '02347Tgmb7wp',
      '019EBwErqCQZe', '019EBwErrdP7u', '019EBwErrdNy2',
      '019EE5jmsdXQ9', // cover: TEKA0231256
    ],
    url: id => `https://dms01.dimu.org/image/${id}?dimension=300x300`,
    sx: -300, sy: 80,
  },
  {
    key: 'posters', to: '/posters', label: 'Posters', count: '80+',
    ids: [
      '02348x7FhZMC', '02348x7CmGVm', '013AmNuezrV5',
      '019EJUBjTqUqk', '022wZWVCU9Lb', '022wZVowJB16', '02348x7BHwsn',
      '022wYzbD49Dd', '019EE6j63fXkB',
      '03348x7CmGVo', // cover: FVM.149484
    ],
    url: id => `https://dms01.dimu.org/image/${id}?dimension=300x300`,
    sx: 0, sy: 225,
  },
  {
    key: 'nypl', to: '/nypl', label: 'Book Jackets', count: '100',
    ids: [
      '487624', '496639', '487625', '496640', '496641', '487627',
      '496642', '487628', '496643', '487629', '496644', '487630', '496645',
      '487631', '496646',
      '487626', // cover: Image ID 487626
    ],
    url: id => `https://images.nypl.org/index.php?id=${id}&t=r`,
    sx: 300, sy: 80,
  },
]

// ─── Build interleaved item list ───────────────────────────────────────────────
// Interleave across collections so all 3 stacks build up simultaneously
const _rows = []
const _maxLen = Math.max(...COLLECTIONS.map(c => c.ids.length))
for (let ii = 0; ii < _maxLen; ii++) {
  COLLECTIONS.forEach((col, ci) => {
    if (ii >= col.ids.length) return
    const n   = col.ids.length
    const off = ii - (n - 1) / 2
    _rows.push({
      key:      `${col.key}-${col.ids[ii]}`,
      src:      col.url(col.ids[ii]),
      ci, ii, col,
      finalX:   col.sx + off * 2.5,
      finalY:   col.sy - off * off * 0.38,
      finalRot: off * 2.2,
    })
  })
}
const ITEMS    = _rows
const N_ITEMS  = ITEMS.length

// ─── Helpers ───────────────────────────────────────────────────────────────────
function h(i, s) { return (((i * 2654435761) ^ (s * 40503)) >>> 0) / 0xFFFFFFFF }

// Evenly-spaced angles around 360° with a small per-item jitter
// guarantees every quadrant is covered
function flyFrom(idx) {
  const base  = (idx / N_ITEMS) * Math.PI * 2
  const noise = (h(idx, 7) - 0.5) * (Math.PI / N_ITEMS) * 3   // ±1.5 slots of jitter
  const a     = base + noise
  const dist  = 1500 + h(idx, 8) * 500                         // 1500–2000 px radius
  return { dx: Math.cos(a) * dist, dy: Math.sin(a) * dist * 0.72 }
}

// ─── Terminal Home ─────────────────────────────────────────────────────────────
function TerminalHome() {
  const FONT = '"IBM Plex Mono", monospace'
  return (
    <div style={{ position: 'fixed', inset: 0, background: '#000', color: '#fff', overflow: 'auto' }}>
      <Nav />
      <div style={{ paddingTop: 80, maxWidth: 720, margin: '0 auto', padding: '80px 40px 60px' }}>

        {/* Header */}
        <div style={{ borderBottom: '1px solid #fff', paddingBottom: 20, marginBottom: 40 }}>
          <p style={{ fontFamily: FONT, fontSize: 9, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', margin: '0 0 10px' }}>
            THE ARCHIVE BROWSER · INDEX
          </p>
          <p style={{ fontFamily: FONT, fontSize: 8, letterSpacing: '0.08em', color: 'rgba(255,255,255,0.3)', margin: 0 }}>
            3 COLLECTIONS · 330 OBJECTS
          </p>
        </div>

        {/* Collection table */}
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.15)' }}>
              {['#', 'COLLECTION', 'SOURCE', 'OBJECTS', ''].map(h => (
                <th key={h} style={{
                  fontFamily: FONT, fontSize: 8, letterSpacing: '0.1em',
                  color: 'rgba(255,255,255,0.4)', textAlign: 'left',
                  padding: '0 0 10px', fontWeight: 400,
                  paddingRight: h === '' ? 0 : 24,
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              { n: '01', label: 'Stamps', source: 'Digitaltmuseum · dimu.org', count: '150', to: '/stamps' },
              { n: '02', label: 'Posters', source: 'Digitaltmuseum · dimu.org', count: '80+', to: '/posters' },
              { n: '03', label: 'Book Jackets', source: 'NYPL Digital Collections', count: '100', to: '/nypl' },
            ].map(row => (
              <tr key={row.n} style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                <td style={{ fontFamily: FONT, fontSize: 9, color: 'rgba(255,255,255,0.3)', padding: '18px 24px 18px 0' }}>{row.n}</td>
                <td style={{ fontFamily: FONT, fontSize: 11, color: '#fff', padding: '18px 24px 18px 0', letterSpacing: '0.02em' }}>{row.label}</td>
                <td style={{ fontFamily: FONT, fontSize: 8, color: 'rgba(255,255,255,0.4)', padding: '18px 24px 18px 0', letterSpacing: '0.04em' }}>{row.source}</td>
                <td style={{ fontFamily: FONT, fontSize: 9, color: 'rgba(255,255,255,0.6)', padding: '18px 24px 18px 0' }}>{row.count}</td>
                <td style={{ padding: '18px 0' }}>
                  <Link to={row.to} style={{
                    fontFamily: FONT, fontSize: 8, letterSpacing: '0.1em',
                    textTransform: 'uppercase', color: '#fff',
                    textDecoration: 'none', borderBottom: '1px solid rgba(255,255,255,0.4)',
                    paddingBottom: 2, whiteSpace: 'nowrap',
                  }}>
                    ENTER →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Footer */}
        <div style={{ marginTop: 60, borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: 20 }}>
          <p style={{ fontFamily: FONT, fontSize: 8, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.08em', margin: 0 }}>
            PRESS [T] TO TOGGLE NORMAL MODE
          </p>
        </div>
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function Home() {
  const { isTerminal } = useTerminal()
  const [landed,     setLanded]     = useState(false)  // BOOM triggered
  const [settled,    setSettled]    = useState(false)  // animations done
  const [hoveredCol, setHoveredCol] = useState(null)
  const pos    = useRef({ x: 0, y: 0 })
  const vel    = useRef({ x: 0, y: 0 })
  const rafRef = useRef(null)
  const grid   = useRef(null)
  const MAX_X  = 520
  const MAX_Y  = 440

  // Trigger BOOM at 80 ms; settled once last card lands
  // 42 items × 50ms stagger + 1000ms anim → last card done at ~3130ms
  useEffect(() => {
    const t1 = setTimeout(() => setLanded(true),  80)
    const t2 = setTimeout(() => setSettled(true), 3300)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [])

  // Wheel → velocity
  useEffect(() => {
    const onWheel = e => {
      e.preventDefault()
      vel.current.x -= e.deltaX * 0.38
      vel.current.y -= e.deltaY * 0.38
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    return () => window.removeEventListener('wheel', onWheel)
  }, [])

  // RAF momentum + soft-bounce bounds
  useEffect(() => {
    const FRICTION = 0.88
    const tick = () => {
      vel.current.x *= FRICTION
      vel.current.y *= FRICTION
      pos.current.x += vel.current.x
      pos.current.y += vel.current.y
      if (pos.current.x >  MAX_X) { pos.current.x =  MAX_X; vel.current.x *= -0.25 }
      if (pos.current.x < -MAX_X) { pos.current.x = -MAX_X; vel.current.x *= -0.25 }
      if (pos.current.y >  MAX_Y) { pos.current.y =  MAX_Y; vel.current.y *= -0.25 }
      if (pos.current.y < -MAX_Y) { pos.current.y = -MAX_Y; vel.current.y *= -0.25 }
      if (grid.current) {
        grid.current.style.transform =
          `translate(calc(-50% + ${pos.current.x}px), calc(-50% + ${pos.current.y}px))`
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  if (isTerminal) return <TerminalHome />

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#f2f0eb', overflow: 'hidden' }}>

      {/* ── Canvas — everything lives here and pans together ─────────── */}
      <div
        ref={grid}
        style={{
          position: 'absolute',
          top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 1, height: 1,
          willChange: 'transform',
        }}
      >
        {/* Wordmark — sits above the stacks in canvas space */}
        <div style={{
          position: 'absolute',
          left: 0, top: 0,
          transform: 'translate(-50%, calc(-50% - 155px))',
          textAlign: 'center',
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
          zIndex: 200,
          opacity: landed ? 1 : 0,
          transition: 'opacity 1.4s ease 0.8s',
        }}>
          <h1 style={{
            fontFamily: 'Cheltenham, "ITC Cheltenham", "Playfair Display", Georgia, serif',
            fontSize: 52,
            fontWeight: 400,
            letterSpacing: '-0.02em',
            color: '#1a1918',
            margin: 0,
            lineHeight: 1,
          }}>
            The Archive Browser
          </h1>
          <p style={{
            marginTop: 13,
            fontFamily: '"IBM Plex Mono", monospace',
            fontSize: 8,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            color: '#9a9890',
          }}>
            330 objects · 3 collections
          </p>
        </div>

        {/* ── Images ──────────────────────────────────────────────────── */}
        {ITEMS.map((item, idx) => {
          const fly = flyFrom(idx)
          const n   = item.col.ids.length
          const off = item.ii - (n - 1) / 2

          // Hover extras: fan wider + lift cards
          const isH  = settled && hoveredCol === item.ci
          const hR   = isH ? off * 1.8 : 0
          const hY   = isH ? -(Math.abs(off) * 5 + 8) : 0

          // Transform values for each phase
          const tx = landed ? item.finalX           : item.finalX + fly.dx
          const ty = landed ? item.finalY + hY      : item.finalY + fly.dy
          const sc = landed ? 1                     : 2.7
          const rt = landed ? item.finalRot + hR    : 0

          const stagger  = `${idx * 50}ms`
          const landEase = 'cubic-bezier(0.08, 0.82, 0.17, 1.0)'

          return (
            <img
              key={item.key}
              src={item.src}
              alt=""
              draggable={false}
              style={{
                position:  'absolute',
                left: 0, top: 0,
                width: 112, height: 154,
                objectFit: 'contain',
                userSelect: 'none',
                pointerEvents: 'none',
                zIndex: item.ii,
                opacity: landed ? 1 : 0,
                filter:  `blur(${landed ? 0 : 16}px)`,
                transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(${sc}) rotate(${rt}deg)`,
                transition: landed
                  ? settled
                    ? `transform 0.2s ease, filter 0.2s ease`
                    : `transform 1.0s ${landEase} ${stagger}, filter 0.7s ease ${stagger}, opacity 0.25s ease ${stagger}`
                  : 'none',
              }}
            />
          )
        })}

        {/* ── Stack labels + click targets ───────────────────────────── */}
        {COLLECTIONS.map((col, ci) => (
          <div key={col.key}>

            {/* Invisible hit target covers the stack area */}
            <Link
              to={col.to}
              onMouseEnter={() => settled && setHoveredCol(ci)}
              onMouseLeave={() => setHoveredCol(null)}
              style={{
                position: 'absolute',
                left: 0, top: 0,
                transform: `translate(calc(-50% + ${col.sx}px), calc(-50% + ${col.sy}px))`,
                display: 'block',
                width: 160, height: 200,
                zIndex: 50,
                opacity: 0,
                cursor: 'pointer',
              }}
            />

            {/* Label below stack */}
            <div style={{
              position: 'absolute',
              left: 0, top: 0,
              transform: `translate(calc(-50% + ${col.sx}px), calc(-50% + ${col.sy + 108}px))`,
              textAlign: 'center',
              pointerEvents: 'none',
              zIndex: 60,
              opacity: settled ? 1 : 0,
              transition: `opacity 0.5s ease ${0.15 + ci * 0.08}s`,
              whiteSpace: 'nowrap',
            }}>
              <p style={{
                fontFamily: '"IBM Plex Mono", monospace',
                fontSize: 8,
                color: '#8a8880',
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                margin: 0,
              }}>{col.label}</p>
              <p style={{
                fontFamily: '"IBM Plex Mono", monospace',
                fontSize: 7,
                color: '#b2b0ab',
                letterSpacing: '0.08em',
                margin: '4px 0 0',
              }}>{col.count} items</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Pan hint ─────────────────────────────────────────────────── */}
      <p style={{
        position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
        fontFamily: '"IBM Plex Mono", monospace', fontSize: 9,
        color: '#b2b0ab', letterSpacing: '0.1em', textTransform: 'uppercase',
        pointerEvents: 'none', zIndex: 100,
        opacity: settled ? 1 : 0,
        transition: 'opacity 0.6s ease',
      }}>
        Swipe to pan · Click to enter
      </p>
    </div>
  )
}
