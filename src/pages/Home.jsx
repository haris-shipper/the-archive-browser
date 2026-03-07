import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useTerminal } from '../context/TerminalContext.jsx'
import { useMobile } from '../hooks/useMobile.js'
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
    sx: -260, sy: -220,   // top-left
  },
  {
    key: 'industrial', to: '/industrial', label: 'Industrial', count: '100+',
    ids: [
      '022yizGBtfAQ', '022ykzFEjsi6', '032wZW32Nr3A', '022ykVUQKJYn',
      '0331wyLxaqqT', '0331wyLxbBAe', '032wZVouoWc7', '022wZVouoWc6',
    ],
    url: id => `https://dms01.dimu.org/image/${id}?dimension=300x300`,
    sx: 260, sy: -220,    // top-right
  },
  {
    key: 'storefronts', to: '/storefronts', label: 'Storefronts', count: '425',
    ids: [
      '3984408', '5761488', '58835692', '3984667', '3984605',
      '3984568', '3984491', '3984522', '3984453', '3984576',
      '3984612', '3984644', '3984698',
    ],
    url: id => `https://images.nypl.org/index.php?id=${id}&t=r`,
    sx: -460, sy: 10,     // mid-left
  },
  {
    key: 'hq', to: '/hq', label: 'Headquarters', count: '4 cos.',
    ids: [
      'https://upload.wikimedia.org/wikipedia/commons/5/5d/Highland_park_plant_1.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Ford_Piquette_Avenue_Plant_-_Detroit_Michigan.jpg/960px-Ford_Piquette_Avenue_Plant_-_Detroit_Michigan.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bf/Pittsburgh-pennsylvania-usx-tower.jpg/1280px-Pittsburgh-pennsylvania-usx-tower.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Edison_machine_works_goerck_street_new_york_1881.png/960px-Edison_machine_works_goerck_street_new_york_1881.png',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Highland_Park_Ford_plant.jpg/960px-Highland_Park_Ford_plant.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/IBM_CHQ_-_Oct_2014.jpg/960px-IBM_CHQ_-_Oct_2014.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/8/8c/Ford_Mack_Avenue_Plant_1904.jpg',
      'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/Ford_Piquette_Avenue_Plant_-_Front_Exterior.jpg/960px-Ford_Piquette_Avenue_Plant_-_Front_Exterior.jpg',
    ],
    url: id => id,
    sx: 460, sy: 10,      // mid-right
  },
  {
    key: 'posters', to: '/posters', label: 'Posters', count: '80+',
    ids: [
      '02348x7FhZMC', '02348x7CmGVm', '013AmNuezrV5',
      '019EJUBjTqUqk', '022wZWVCU9Lb', '022wZVowJB16', '02348x7BHwsn',
      '022wYzbD49Dd', '019EE6j63fXkB',
      '03348x7CmGVo',
    ],
    url: id => `https://dms01.dimu.org/image/${id}?dimension=300x300`,
    sx: -260, sy: 240,    // bottom-left
  },
  {
    key: 'nypl', to: '/nypl', label: 'Book Jackets', count: '200',
    ids: [
      '487624', '496639', '487625', '496640', '496641', '487627',
      '496642', '487628', '496643', '487629', '496644', '487630', '496645',
      '487631', '496646',
      '487626',
    ],
    url: id => `https://images.nypl.org/index.php?id=${id}&t=r`,
    sx: 260, sy: 240,     // bottom-right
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
  const dist  = 2400 + h(idx, 8) * 800                         // 2400–3200 px radius
  return { dx: Math.cos(a) * dist, dy: Math.sin(a) * dist * 0.72 }
}

// ─── Terminal Home ─────────────────────────────────────────────────────────────
const TH = {
  bg: '#000', bright: '#a0e060', mid: '#507830', dim: '#2a4018',
  border: '#192e10', F: '"IBM Plex Mono", monospace',
}

function TerminalHome() {
  const COLLECTIONS = [
    { n: '01', label: 'Stamps',       source: 'Digitaltmuseum · S-TEK',     count: '450+', to: '/stamps' },
    { n: '02', label: 'Posters',      source: 'Digitaltmuseum',             count: '80+',  to: '/posters' },
    { n: '03', label: 'Book Jackets', source: 'NYPL Digital Collections',   count: '200',  to: '/nypl' },
    { n: '04', label: 'Headquarters', source: 'LOC · Wikimedia',            count: '4 cos.', to: '/hq' },
    { n: '05', label: 'Storefronts',  source: 'NYPL Digital Collections',   count: '425',  to: '/storefronts' },
    { n: '06', label: 'Industrial',   source: 'Digitaltmuseum · Atlas Copco · SKF', count: '200+', to: '/industrial' },
  ]

  return (
    <div style={{ position: 'fixed', inset: 0, background: TH.bg, color: TH.bright, overflow: 'auto' }}>
      <Nav />
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '80px 40px 60px' }}>

        {/* Header */}
        <div style={{ borderBottom: `2px solid ${TH.bright}`, paddingBottom: 20, marginBottom: 0 }}>
          <p style={{ fontFamily: TH.F, fontSize: 9, letterSpacing: '0.14em', color: TH.bright, margin: '0 0 6px' }}>
            THE ARCHIVE BROWSER · MASTER INDEX
          </p>
          <p style={{ fontFamily: TH.F, fontSize: 7.5, letterSpacing: '0.1em', color: TH.dim, margin: 0 }}>
            6 COLLECTIONS · 1300+ OBJECTS · DIGITALTMUSEUM · NYPL · LOC · WIKIMEDIA
          </p>
        </div>

        {/* Column headers */}
        <div style={{ display: 'flex', gap: 0, padding: '8px 0', borderBottom: `1px solid ${TH.border}`, marginBottom: 0 }}>
          {[['#', 28], ['COLLECTION', 200], ['SOURCE', 260], ['OBJECTS', 80], ['', 80]].map(([label, w]) => (
            <span key={label} style={{ fontFamily: TH.F, fontSize: 7, color: TH.dim, letterSpacing: '0.12em', width: w, flexShrink: 0 }}>{label}</span>
          ))}
        </div>

        {/* Collection rows */}
        {COLLECTIONS.map((row, i) => (
          <div key={row.n} style={{
            display: 'flex', gap: 0, padding: '16px 0',
            borderBottom: `1px solid ${TH.border}`,
            transition: 'background 0.1s',
          }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(100,200,50,0.04)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <span style={{ fontFamily: TH.F, fontSize: 8, color: TH.dim, width: 28, flexShrink: 0, paddingTop: 2 }}>{row.n}</span>
            <span style={{ fontFamily: TH.F, fontSize: 14, color: TH.bright, width: 200, flexShrink: 0, letterSpacing: '-0.01em' }}>{row.label}</span>
            <span style={{ fontFamily: TH.F, fontSize: 7.5, color: TH.mid, width: 260, flexShrink: 0, letterSpacing: '0.04em', paddingTop: 3 }}>{row.source}</span>
            <span style={{ fontFamily: TH.F, fontSize: 8, color: TH.mid, width: 80, flexShrink: 0, paddingTop: 2 }}>{row.count}</span>
            <Link to={row.to} style={{
              fontFamily: TH.F, fontSize: 7.5, letterSpacing: '0.1em',
              color: TH.bright, textDecoration: 'none',
              borderBottom: `1px solid ${TH.mid}`, paddingBottom: 1,
              whiteSpace: 'nowrap', alignSelf: 'flex-start', marginTop: 2,
            }}>
              ENTER →
            </Link>
          </div>
        ))}

        {/* Footer */}
        <div style={{ marginTop: 40, paddingTop: 16, borderTop: `1px solid ${TH.border}` }}>
          <p style={{ fontFamily: TH.F, fontSize: 7, color: TH.dim, letterSpacing: '0.1em', margin: 0 }}>
            [T] VISUAL MODE · [CLICK COLLECTION] BROWSE ARCHIVE
          </p>
        </div>
      </div>
    </div>
  )
}

// ─── Mobile Home ──────────────────────────────────────────────────────────────
const SERIF_M = 'Cheltenham, "ITC Cheltenham", "Playfair Display", Georgia, serif'
const MONO_M  = '"IBM Plex Mono", monospace'

const MOBILE_CATS = COLLECTIONS.map(col => ({
  key:   col.key,
  to:    col.to,
  label: col.label,
  count: col.count,
  previews: col.ids.slice(0, 3).map(id => col.url(id)),
}))

function MobileCollectionCard({ cat, index, visible }) {
  const angles = [-9, 0, 9]
  return (
    <Link to={cat.to} style={{ textDecoration: 'none', display: 'block' }}>
      <div
        style={{
          display: 'flex', alignItems: 'center', gap: 18,
          padding: '14px 16px',
          background: '#111110',
          border: '1px solid #191714',
          opacity: visible ? 1 : 0,
          transform: visible ? 'none' : 'translateY(14px)',
          transition: `opacity 0.5s ease ${0.08 + index * 0.06}s, transform 0.5s ease ${0.08 + index * 0.06}s`,
        }}
        onTouchStart={e => { e.currentTarget.style.background = '#171512' }}
        onTouchEnd={e => { e.currentTarget.style.background = '#111110' }}
      >
        {/* Preview stack */}
        <div style={{ width: 60, height: 76, position: 'relative', flexShrink: 0 }}>
          {cat.previews.map((src, j) => (
            <img
              key={src}
              src={src}
              alt=""
              style={{
                position: 'absolute',
                width: 42, height: 56,
                objectFit: 'contain',
                left: '50%', top: '50%',
                transform: `translate(-50%, -50%) rotate(${angles[j]}deg)`,
                zIndex: j,
              }}
            />
          ))}
        </div>

        {/* Info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{
            fontFamily: SERIF_M, fontSize: 19, color: '#d0cec8',
            margin: 0, letterSpacing: '-0.01em', lineHeight: 1.1,
          }}>
            {cat.label}
          </p>
          <p style={{
            fontFamily: MONO_M, fontSize: 7.5, color: '#2e2c28',
            letterSpacing: '0.1em', margin: '5px 0 0',
          }}>
            {cat.count} items
          </p>
        </div>

        <span style={{ fontFamily: MONO_M, fontSize: 14, color: '#252320', flexShrink: 0 }}>→</span>
      </div>
    </Link>
  )
}

function MobileHome() {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 80)
    return () => clearTimeout(t)
  }, [])

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: '#0b0b0a',
      overflowY: 'auto', WebkitOverflowScrolling: 'touch',
      scrollbarWidth: 'none', msOverflowStyle: 'none',
    }}>
      {/* Header */}
      <div style={{
        padding: '72px 24px 36px',
        opacity: visible ? 1 : 0,
        transform: visible ? 'none' : 'translateY(10px)',
        transition: 'opacity 0.6s ease, transform 0.6s ease',
      }}>
        <h1 style={{
          fontFamily: SERIF_M, fontSize: 38, fontWeight: 400,
          color: '#d0cec8', letterSpacing: '-0.025em',
          margin: 0, lineHeight: 1.05,
        }}>
          The Archive<br />Browser
        </h1>
        <p style={{
          fontFamily: MONO_M, fontSize: 8, color: '#2a2820',
          letterSpacing: '0.14em', textTransform: 'uppercase', marginTop: 14,
        }}>
          6 collections · 1300+ objects
        </p>
      </div>

      {/* Collection list */}
      <div style={{ padding: '0 16px 72px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {MOBILE_CATS.map((cat, i) => (
          <MobileCollectionCard key={cat.key} cat={cat} index={i} visible={visible} />
        ))}
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function Home() {
  const { isTerminal } = useTerminal()
  const isMobile = useMobile()

  const [landed,     setLanded]     = useState(false)  // images start flying
  const [settled,    setSettled]    = useState(false)  // all images landed
  const [lightsOn,   setLightsOn]   = useState(false)  // bg flips to off-white
  const [hoveredCol, setHoveredCol] = useState(null)
  const pos    = useRef({ x: 0, y: 0 })
  const vel    = useRef({ x: 0, y: 0 })
  const rafRef = useRef(null)
  const grid   = useRef(null)
  const MAX_X  = 700
  const MAX_Y  = 480

  // Phase timings:
  // 75 items × 35ms stagger + 1000ms anim → last card done ~3750ms
  // lightsOn fires just after, bg transitions dark→off-white over 1.8s
  useEffect(() => {
    const t1 = setTimeout(() => setLanded(true),   80)
    const t2 = setTimeout(() => setSettled(true),  3900)
    const t3 = setTimeout(() => setLightsOn(true), 4100)  // brief pause then lights on
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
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

  if (isMobile)    return <MobileHome />
  if (isTerminal) return <TerminalHome />

  return (
    <div style={{
      position: 'fixed', inset: 0, overflow: 'hidden',
      background: lightsOn ? '#f2f0eb' : '#0b0b0a',
      transition: lightsOn ? 'background 1.8s cubic-bezier(0.25, 0.1, 0.1, 1)' : 'none',
    }}>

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
        {/* Wordmark — centered in canvas */}
        <div style={{
          position: 'absolute',
          left: 0, top: 0,
          transform: 'translate(-50%, -50%)',
          textAlign: 'center',
          whiteSpace: 'nowrap',
          zIndex: 200,
          pointerEvents: 'none',
          opacity: lightsOn ? 1 : 0,
          transition: 'opacity 1.2s ease 0.2s',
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
            pointerEvents: 'none',
          }}>
            330 objects · 6 collections
          </p>
        </div>

        {/* ── Images ──────────────────────────────────────────────────── */}
        {ITEMS.map((item, idx) => {
          const fly = flyFrom(idx)
          const n   = item.col.ids.length
          const off = item.ii - (n - 1) / 2

          // Hover extras: fan wider + lift cards
          const isH  = lightsOn && hoveredCol === item.ci
          const hR   = isH ? off * 1.8 : 0
          const hY   = isH ? -(Math.abs(off) * 5 + 8) : 0

          // Transform values for each phase
          const tx = landed ? item.finalX           : item.finalX + fly.dx
          const ty = landed ? item.finalY + hY      : item.finalY + fly.dy
          const sc = landed ? 1                     : 2.7
          const rt = landed ? item.finalRot + hR    : 0

          const stagger  = `${idx * 35}ms`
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
                filter:  landed ? 'brightness(1) saturate(1) blur(0px)' : 'brightness(4) saturate(0) blur(12px)',
                transform: `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(${sc}) rotate(${rt}deg)`,
                transition: landed
                  ? settled
                    ? `transform 0.2s ease, filter 0.2s ease`
                    : `transform 1.0s ${landEase} ${stagger}, filter 0.9s ease ${stagger}, opacity 0.3s ease ${stagger}`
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
              onMouseEnter={() => lightsOn && setHoveredCol(ci)}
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
              opacity: lightsOn ? 1 : 0,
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
        opacity: lightsOn ? 1 : 0,
        transition: 'opacity 0.6s ease',
      }}>
        Swipe to pan · Click to enter
      </p>
    </div>
  )
}
