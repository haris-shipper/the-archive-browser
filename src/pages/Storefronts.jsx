import { useState, useEffect, useRef, useMemo } from 'react'
import Nav from '../components/Nav.jsx'
import { useTerminal } from '../context/TerminalContext.jsx'
import { useMobile } from '../hooks/useMobile.js'
import MobileSwipeView from '../components/MobileSwipeView.jsx'
import data from '../../public/data/storefronts.json'

const ITEMS = data.items

function nyplImg(imageID, size = 'r') {
  return `https://images.nypl.org/index.php?id=${imageID}&t=${size}`
}

// ─── Layout ───────────────────────────────────────────────────────────────────
const COLS      = 6
const DISPLAY_W = 192
const DISPLAY_H = 140
const GAP       = 28
const COL_GAP   = DISPLAY_W + GAP
const ROW_GAP   = DISPLAY_H + GAP
const ROW_STAGGER = Math.round(COL_GAP / 2)

function jitter(i, salt, range) {
  return ((i * salt + i * i * 7) % (range * 2 + 1)) - range
}

const POSITIONS = ITEMS.map((_, i) => {
  const col = i % COLS
  const row = Math.floor(i / COLS)
  return [
    col * COL_GAP + (row % 2 === 0 ? 0 : ROW_STAGGER) + jitter(i, 31, 10),
    row * ROW_GAP + jitter(i, 17, 7),
  ]
})

const W = (COLS - 1) * COL_GAP + ROW_STAGGER + DISPLAY_W + 80
const H = (Math.ceil(ITEMS.length / COLS) - 1) * ROW_GAP + DISPLAY_H + 80

// ─── Card ─────────────────────────────────────────────────────────────────────
function StorefrontCard({ item, x, y, onClick }) {
  const [loaded, setLoaded] = useState(false)

  return (
    <div
      onClick={() => loaded && onClick(item)}
      style={{
        position: 'absolute', left: x, top: y,
        width: DISPLAY_W, height: DISPLAY_H,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        opacity: loaded ? 1 : 0,
        transition: 'opacity 0.5s ease, transform 0.2s ease',
        cursor: loaded ? 'pointer' : 'default',
      }}
      onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.06)'}
      onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
    >
      <img
        src={nyplImg(item.imageID, 'r')}
        alt=""
        onLoad={() => setLoaded(true)}
        draggable={false}
        style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', display: 'block', userSelect: 'none' }}
      />
    </div>
  )
}

// ─── Detail overlay ───────────────────────────────────────────────────────────
function DetailView({ item, onClose }) {
  const [imgLoaded, setImgLoaded] = useState(false)

  useEffect(() => {
    const h = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(17,17,16,0.94)',
      backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        display: 'flex', gap: 56, alignItems: 'flex-start',
        padding: 48, maxWidth: 1300, width: '100%',
      }}>

        {/* image */}
        <div style={{ flexShrink: 0 }}>
          <img
            src={nyplImg(item.imageID, 'w')}
            alt=""
            onLoad={() => setImgLoaded(true)}
            style={{
              display: 'block', width: 660, height: 500,
              objectFit: 'contain', objectPosition: 'top center',
              opacity: imgLoaded ? 1 : 0, transition: 'opacity 0.4s ease',
            }}
          />
        </div>

        {/* metadata */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, flex: 1 }}>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {[
              ['Title',   item.title || '—'],
              ['Date',    item.date  || '—'],
              ['Image ID', item.imageID],
              ['Source',  'NYPL Digital Collections'],
              ['License', 'Public domain'],
            ].map(([label, value]) => (
              <div key={label} style={{ display: 'flex', gap: 16 }}>
                <span style={{
                  fontFamily: 'var(--font-mono)', fontSize: 8,
                  color: 'var(--text-dim)', letterSpacing: '0.08em',
                  textTransform: 'uppercase', width: 72, flexShrink: 0, paddingTop: 1,
                }}>
                  {label}
                </span>
                <span style={{
                  fontFamily: 'var(--font-mono)', fontSize: 9,
                  color: 'var(--text-muted)', letterSpacing: '0.04em', lineHeight: 1.4,
                }}>
                  {value}
                </span>
              </div>
            ))}
          </div>

          {item.nypl_url && (
            <a
              href={item.nypl_url}
              target="_blank" rel="noreferrer"
              style={{
                fontFamily: 'var(--font-mono)', fontSize: 8,
                color: 'var(--text-dim)', letterSpacing: '0.08em',
                textTransform: 'uppercase', textDecoration: 'none',
                borderBottom: '1px solid var(--border)', paddingBottom: 2,
                width: 'fit-content', marginTop: 4,
              }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--text-muted)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-dim)'}
            >
              Open in NYPL →
            </a>
          )}

          <p style={{
            marginTop: 'auto',
            fontFamily: 'var(--font-mono)', fontSize: 8,
            color: 'var(--text-dim)', letterSpacing: '0.1em', textTransform: 'uppercase',
          }}>
            ESC / click to close
          </p>
        </div>
      </div>
    </div>
  )
}

// ─── Terminal palette ─────────────────────────────────────────────────────────
const T = {
  bg: '#000', bright: '#a0e060', mid: '#507830', dim: '#2a4018',
  border: '#192e10', hover: 'rgba(100,200,50,0.07)', F: '"IBM Plex Mono", monospace',
}

// ─── Terminal detail ──────────────────────────────────────────────────────────
function TerminalDetail({ item, onClose }) {
  useEffect(() => {
    const h = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 1000, background: T.bg, display: 'flex', flexDirection: 'column' }}>
      <div style={{ borderBottom: `2px solid ${T.bright}`, flexShrink: 0 }}>
        <div style={{ padding: '0 20px', height: 40, display: 'flex', alignItems: 'center', gap: 20, borderBottom: `1px solid ${T.border}` }}>
          <span style={{ fontFamily: T.F, fontSize: 9, letterSpacing: '0.12em', color: T.bright }}>STOREFRONTS · OBJECT REPORT</span>
          <span style={{ fontFamily: T.F, fontSize: 8, color: T.mid, letterSpacing: '0.06em' }}>REF: {item.imageID}</span>
          <span style={{ marginLeft: 'auto', fontFamily: T.F, fontSize: 7.5, color: T.dim, letterSpacing: '0.1em' }}>● RECORD OPEN · [ESC] BACK</span>
        </div>
        <div style={{ padding: '6px 20px', display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: T.F, fontSize: 7, color: T.dim }}>SRC: NEW YORK PUBLIC LIBRARY DIGITAL COLLECTIONS</span>
          <span style={{ fontFamily: T.F, fontSize: 7, color: T.dim }}>TYPE: PHOTOGRAPH · STOREFRONT</span>
        </div>
      </div>
      <div onClick={e => e.stopPropagation()} style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <div style={{ width: 360, flexShrink: 0, borderRight: `1px solid ${T.border}`, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          {item.title && (
            <div style={{ padding: '18px 22px 16px', borderBottom: `1px solid ${T.border}` }}>
              <p style={{ fontFamily: T.F, fontSize: 13, color: T.bright, lineHeight: 1.5, margin: 0 }}>{item.title}</p>
            </div>
          )}
          {[
            ['DATE',     item.date || '—'],
            ['IMAGE ID', item.imageID],
            ['LICENSE',  'Public domain'],
            ['SOURCE',   'NYPL Digital Collections'],
          ].map(([label, value]) => (
            <div key={label} style={{ display: 'flex', borderBottom: `1px solid ${T.border}`, padding: '9px 22px' }}>
              <span style={{ fontFamily: T.F, fontSize: 7, color: T.dim, letterSpacing: '0.1em', width: 80, flexShrink: 0, paddingTop: 2 }}>{label}</span>
              <span style={{ fontFamily: T.F, fontSize: 8.5, color: T.mid, letterSpacing: '0.03em', lineHeight: 1.5 }}>{value}</span>
            </div>
          ))}
          {item.nypl_url && (
            <div style={{ padding: '14px 22px', marginTop: 'auto', borderTop: `1px solid ${T.border}` }}>
              <a href={item.nypl_url} target="_blank" rel="noreferrer"
                style={{ fontFamily: T.F, fontSize: 7.5, color: T.bright, letterSpacing: '0.1em', textDecoration: 'none', borderBottom: `1px solid ${T.mid}`, paddingBottom: 2 }}>
                ↗ OPEN IN NYPL DIGITAL COLLECTIONS
              </a>
            </div>
          )}
        </div>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: T.bg, position: 'relative' }}>
          <span style={{ position: 'absolute', top: 14, left: 14, fontFamily: T.F, fontSize: 11, color: T.border, lineHeight: 1 }}>┌</span>
          <span style={{ position: 'absolute', top: 14, right: 14, fontFamily: T.F, fontSize: 11, color: T.border, lineHeight: 1 }}>┐</span>
          <span style={{ position: 'absolute', bottom: 14, left: 14, fontFamily: T.F, fontSize: 11, color: T.border, lineHeight: 1 }}>└</span>
          <span style={{ position: 'absolute', bottom: 14, right: 14, fontFamily: T.F, fontSize: 11, color: T.border, lineHeight: 1 }}>┘</span>
          <img src={nyplImg(item.imageID, 'w')} alt="" style={{ maxWidth: 'calc(100% - 56px)', maxHeight: 'calc(100% - 56px)', objectFit: 'contain', display: 'block' }} />
        </div>
      </div>
    </div>
  )
}

// ─── Terminal card ─────────────────────────────────────────────────────────────
function TerminalCard({ item, index, onSelect }) {
  const [loaded, setLoaded] = useState(false)
  const [hov, setHov] = useState(false)

  return (
    <div onClick={() => onSelect(item)} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ display: 'flex', flexDirection: 'column', background: T.bg, cursor: 'pointer', outline: hov ? `1px solid ${T.bright}` : `1px solid ${T.border}`, transition: 'outline-color 0.12s' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 8px', borderBottom: `1px solid ${T.border}` }}>
        <span style={{ fontFamily: T.F, fontSize: 7, color: hov ? T.bright : T.mid, letterSpacing: '0.1em', transition: 'color 0.1s' }}>{String(index + 1).padStart(3, '0')}</span>
        {item.date && <span style={{ fontFamily: T.F, fontSize: 7, color: T.dim, letterSpacing: '0.04em' }}>{item.date.slice(0, 4)}</span>}
      </div>
      <div style={{ aspectRatio: '4/3', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 7, background: loaded ? T.bg : T.hover, position: 'relative' }}>
        {!loaded && <span style={{ position: 'absolute', fontFamily: T.F, fontSize: 8, color: T.dim, letterSpacing: '0.3em' }}>···</span>}
        <img src={nyplImg(item.imageID, 'r')} alt="" onLoad={() => setLoaded(true)} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', opacity: loaded ? 1 : 0, display: 'block' }} />
      </div>
      <div style={{ padding: '4px 8px', borderTop: `1px solid ${T.border}` }}>
        <span style={{ fontFamily: T.F, fontSize: 6.5, color: hov ? T.bright : T.mid, letterSpacing: '0.02em', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', transition: 'color 0.1s' }}>
          {item.title || item.imageID}
        </span>
      </div>
    </div>
  )
}

// ─── Terminal gallery ─────────────────────────────────────────────────────────
function TerminalStorefronts() {
  const [selected, setSelected] = useState(null)
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)

  const filtered = useMemo(() => {
    if (!query.trim()) return ITEMS
    const q = query.toLowerCase()
    return ITEMS.filter(item =>
      (item.title || '').toLowerCase().includes(q) ||
      (item.date  || '').includes(q) ||
      item.imageID.includes(q)
    )
  }, [query])

  useEffect(() => {
    const h = e => { if (e.key === 'Escape' && !selected) { setQuery(''); inputRef.current?.focus() } }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [selected])

  return (
    <div style={{ position: 'fixed', inset: 0, background: T.bg, color: T.bright, display: 'flex', flexDirection: 'column' }}>
      <Nav />
      <div style={{ marginTop: 40, borderBottom: `2px solid ${T.bright}`, flexShrink: 0 }}>
        <div style={{ padding: '8px 20px', borderBottom: `1px solid ${T.border}`, display: 'flex', alignItems: 'center' }}>
          <span style={{ fontFamily: T.F, fontSize: 9, color: T.bright, letterSpacing: '0.12em' }}>STOREFRONTS · NYPL DIGITAL COLLECTIONS</span>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 20, alignItems: 'center' }}>
            <span style={{ fontFamily: T.F, fontSize: 7.5, color: T.mid, letterSpacing: '0.1em' }}>◼ {ITEMS.length} RECORDS</span>
            {query && <span style={{ fontFamily: T.F, fontSize: 7.5, color: T.bright, letterSpacing: '0.1em' }}>{filtered.length} MATCH</span>}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', padding: '0 20px', borderBottom: `1px solid ${T.border}`, height: 34 }}>
          <span style={{ fontFamily: T.F, fontSize: 10, color: T.mid, marginRight: 10, lineHeight: 1 }}>›</span>
          <input ref={inputRef} type="text" placeholder="FILTER BY TITLE, DATE, OR IMAGE ID..." value={query} onChange={e => setQuery(e.target.value)}
            style={{ flex: 1, background: 'none', border: 'none', outline: 'none', fontFamily: T.F, fontSize: 8.5, color: T.bright, letterSpacing: '0.08em', caretColor: T.bright }} />
          {query && <button onClick={() => setQuery('')} style={{ fontFamily: T.F, fontSize: 7.5, color: T.dim, background: 'none', border: 'none', cursor: 'pointer', letterSpacing: '0.1em' }}>[CLR]</button>}
        </div>
      </div>
      <div style={{ overflowY: 'auto', flex: 1 }}>
        {filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', fontFamily: T.F, fontSize: 8.5, color: T.dim, letterSpacing: '0.1em' }}>NO RECORDS MATCH "{query}"</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1px', background: T.border }}>
            {filtered.map((item, i) => <TerminalCard key={item.id || item.imageID} item={item} index={i} onSelect={setSelected} />)}
          </div>
        )}
      </div>
      <div style={{ borderTop: `1px solid ${T.border}`, padding: '5px 20px', display: 'flex', alignItems: 'center', gap: 20, flexShrink: 0 }}>
        <span style={{ fontFamily: T.F, fontSize: 7, color: T.dim, letterSpacing: '0.1em' }}>[SCROLL] BROWSE</span>
        <span style={{ fontFamily: T.F, fontSize: 7, color: T.border }}>│</span>
        <span style={{ fontFamily: T.F, fontSize: 7, color: T.dim, letterSpacing: '0.1em' }}>[CLICK] OPEN RECORD</span>
        <span style={{ fontFamily: T.F, fontSize: 7, color: T.border }}>│</span>
        <span style={{ fontFamily: T.F, fontSize: 7, color: T.dim, letterSpacing: '0.1em' }}>[T] VISUAL MODE</span>
        <span style={{ marginLeft: 'auto', fontFamily: T.F, fontSize: 7, color: T.mid, letterSpacing: '0.08em' }}>
          {filtered.length} / {ITEMS.length} RECORDS
        </span>
      </div>
      {selected && <TerminalDetail item={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}

// ─── Mobile adapter ───────────────────────────────────────────────────────────
function MobileStorefronts() {
  const items = ITEMS.map(item => ({
    id:       item.imageID,
    imageUrl: nyplImg(item.imageID, 'r'),
    title:    item.title || '',
    subtitle: item.date || 'NYPL Digital Collections',
    meta: [
      { label: 'Image ID', value: item.imageID },
      { label: 'Date',     value: item.date || '' },
      { label: 'Source',   value: 'NYPL Digital Collections' },
    ].filter(r => r.value),
    externalUrl: null,
  }))
  return <MobileSwipeView items={items} loading={false} category="storefronts" />
}

// ─── Storefronts page ─────────────────────────────────────────────────────────
export default function Storefronts() {
  const { isTerminal } = useTerminal()
  const isMobile = useMobile()
  const [selected, setSelected] = useState(null)
  const pos     = useRef({ x: 0, y: 0 })
  const vel     = useRef({ x: 0, y: 0 })
  const zoomRef = useRef(1)
  const rafRef  = useRef(null)
  const gridRef = useRef(null)
  const MAX_X   = W / 2 + 80
  const MAX_Y   = H / 2 + 80

  useEffect(() => {
    const onWheel = e => {
      if (isTerminal) return
      e.preventDefault()
      if (e.metaKey || e.ctrlKey) {
        const factor = e.deltaY > 0 ? 0.95 : 1 / 0.95
        zoomRef.current = Math.min(3, Math.max(0.15, zoomRef.current * factor))
      } else {
        vel.current.x -= e.deltaX * 0.38
        vel.current.y -= e.deltaY * 0.38
      }
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    return () => window.removeEventListener('wheel', onWheel)
  }, [isTerminal])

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
      if (gridRef.current) {
        gridRef.current.style.transform =
          `translate(calc(-50% + ${pos.current.x}px), calc(-50% + ${pos.current.y}px)) scale(${zoomRef.current})`
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  if (isMobile)    return <MobileStorefronts />
  if (isTerminal) return <TerminalStorefronts />

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <Nav />

      <div ref={gridRef} style={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%,-50%)',
        width: W, height: H,
        willChange: 'transform',
        marginTop: 30,
      }}>
        {ITEMS.map((item, i) => (
          <StorefrontCard
            key={item.id || item.imageID}
            item={item}
            x={POSITIONS[i][0]}
            y={POSITIONS[i][1]}
            onClick={setSelected}
          />
        ))}
      </div>

      {selected && <DetailView item={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
