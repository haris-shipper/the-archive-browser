import { useState, useEffect, useRef } from 'react'
import Nav from '../components/Nav.jsx'
import { useTerminal } from '../context/TerminalContext.jsx'
import { useMobile } from '../hooks/useMobile.js'
import MobileSwipeView from '../components/MobileSwipeView.jsx'

// ─── 200 book jacket imageIDs — NYPL "Collection of book jackets"
// Source: api.repo.nypl.org · Collection 274b79c0-c5b6-012f-1730-58d385a7bc34
// Images served publicly by NYPL Digital Collections
const IMAGE_IDS = [
  // Original 100
  '487624', '496639', '487625', '496640', '487626', '496641', '487627', '496642',
  '487628', '496643', '487629', '496644', '487630', '496645', '487631', '496646',
  '487632', '496647', '487633', '496648', '487634', '496649', '487635', '496650',
  '487636', '496651', '487637', '1102745', '487638', '496652', '487639', '1103186',
  '487640', '1103187', '487641', '496653', '487642', '1102744', '487643', '496654',
  '487644', '496655', '487645', '496656', '487646', '496657', '487647', '496658',
  '487648', '496659', '487649', '496660', '487650', '496661', '487651', '496662',
  '487652', '496663', '487653', '496664', '487654', '496665', '487655', '496666',
  '487656', '496667', '487657', '496668', '487658', '496669', '487659', '496670',
  '487660', '1103188', '487661', '496671', '487662', '1103189', '487663', '496672',
  '487664', '496673', '487665', '496674', '487666', '496675', '487667', '496676',
  '487668', '496677', '487669', '496678', '487670', '496679', '487671', '496680',
  '487672', '496681', '487673', '496682',
  // Additional 100 — extended sequences from the same collection
  '487674', '496683', '487675', '496684', '487676', '496685', '487677', '496686',
  '487678', '496687', '487679', '496688', '487680', '496689', '487681', '496690',
  '487682', '496691', '487683', '496692', '487684', '496693', '487685', '496694',
  '487686', '496695', '487687', '496696', '487688', '496697', '487689', '496698',
  '487690', '496699', '487691', '496700', '487692', '496701', '487693', '496702',
  '487694', '496703', '487695', '496704', '487696', '496705', '487697', '496706',
  '487698', '496707', '487699', '496708', '487700', '496709', '487701', '496710',
  '487702', '496711', '487703', '496712', '487704', '496713', '487705', '496714',
  '487706', '496715', '487707', '496716', '487708', '496717', '487709', '496718',
  '487710', '496719', '487711', '496720', '487712', '496721', '487713', '496722',
  '487714', '496723', '487715', '496724', '487716', '496725', '487717', '496726',
  '487718', '496727', '487719', '496728', '487720', '496729', '487721', '496730',
  '487722', '496731', '487723', '496732',
]

function nyplImg(imageID, size = 'r') {
  return `https://images.nypl.org/index.php?id=${imageID}&t=${size}`
}

// ─── Layout ───────────────────────────────────────────────────────────────────
const COLS        = 7
const DISPLAY_W   = 132
const DISPLAY_H   = 182
const GAP         = 28   // px gap between item edges (same across all collection pages)
const COL_GAP     = DISPLAY_W + GAP
const ROW_GAP     = DISPLAY_H + GAP
const ROW_STAGGER = Math.round(COL_GAP / 2)

function jitter(i, salt, range) {
  return ((i * salt + i * i * 7) % (range * 2 + 1)) - range
}

const POSITIONS = IMAGE_IDS.map((_, i) => {
  const col = i % COLS
  const row = Math.floor(i / COLS)
  return [
    col * COL_GAP + (row % 2 === 0 ? 0 : ROW_STAGGER) + jitter(i, 31, 12),
    row * ROW_GAP + jitter(i, 17, 9),
  ]
})

const W = (COLS - 1) * COL_GAP + ROW_STAGGER + DISPLAY_W + 80
const H = (Math.ceil(IMAGE_IDS.length / COLS) - 1) * ROW_GAP + DISPLAY_H + 80

// ─── Card ─────────────────────────────────────────────────────────────────────
function NyplCard({ imageID, x, y, onClick }) {
  const src = nyplImg(imageID, 'r')
  const [loaded, setLoaded] = useState(false)

  return (
    <div
      onClick={() => loaded && onClick(imageID)}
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
        src={src} alt=""
        onLoad={() => setLoaded(true)}
        draggable={false}
        style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', display: 'block', userSelect: 'none' }}
      />
    </div>
  )
}

// ─── Detail overlay ───────────────────────────────────────────────────────────
function DetailView({ imageID, onClose }) {
  const src = nyplImg(imageID, 'w')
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
        padding: 48, maxWidth: 1200, width: '100%',
      }}>

        {/* image */}
        <div style={{ flexShrink: 0 }}>
          <img src={src} alt=""
            onLoad={() => setImgLoaded(true)}
            style={{
              display: 'block', width: 460, height: 620,
              objectFit: 'contain', objectPosition: 'top center',
              opacity: imgLoaded ? 1 : 0, transition: 'opacity 0.4s ease',
            }}
          />
        </div>

        {/* metadata */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, flex: 1 }}>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {[
              ['Collection', 'NYPL Book Jackets'],
              ['Image ID',   imageID],
              ['License',    'Public domain · NYPL Digital Collections'],
            ].map(([label, value]) => (
              <div key={label} style={{ display: 'flex', gap: 16 }}>
                <span style={{
                  fontFamily: 'var(--font-mono)', fontSize: 8,
                  color: 'var(--text-dim)', letterSpacing: '0.08em',
                  textTransform: 'uppercase', width: 80, flexShrink: 0, paddingTop: 1,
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

          <a
            href={`https://digitalcollections.nypl.org/collections/274b79c0-c5b6-012f-1730-58d385a7bc34`}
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
            Open collection in NYPL →
          </a>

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
function TerminalNyplDetail({ imageID, onClose }) {
  const src = nyplImg(imageID, 'w')

  useEffect(() => {
    const h = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 1000, background: T.bg, display: 'flex', flexDirection: 'column' }}>
      <div style={{ borderBottom: `2px solid ${T.bright}`, flexShrink: 0 }}>
        <div style={{ padding: '0 20px', height: 40, display: 'flex', alignItems: 'center', gap: 20, borderBottom: `1px solid ${T.border}` }}>
          <span style={{ fontFamily: T.F, fontSize: 9, letterSpacing: '0.12em', color: T.bright }}>BOOK JACKETS · OBJECT REPORT</span>
          <span style={{ fontFamily: T.F, fontSize: 8, color: T.mid, letterSpacing: '0.06em' }}>REF: {imageID}</span>
          <span style={{ marginLeft: 'auto', fontFamily: T.F, fontSize: 7.5, color: T.dim, letterSpacing: '0.1em' }}>● RECORD OPEN · [ESC] BACK</span>
        </div>
        <div style={{ padding: '6px 20px', display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: T.F, fontSize: 7, color: T.dim }}>SRC: NEW YORK PUBLIC LIBRARY DIGITAL COLLECTIONS</span>
          <span style={{ fontFamily: T.F, fontSize: 7, color: T.dim }}>TYPE: BOOK JACKET · COVER ART</span>
        </div>
      </div>
      <div onClick={e => e.stopPropagation()} style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <div style={{ width: 360, flexShrink: 0, borderRight: `1px solid ${T.border}`, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
          {[
            ['COLLECTION',    'NYPL Book Jackets'],
            ['IMAGE ID',      imageID],
            ['LICENSE',       'Public domain'],
            ['SOURCE',        'NYPL Digital Collections'],
            ['COLLECTION ID', '274b79c0-c5b6-012f'],
          ].map(([label, value]) => (
            <div key={label} style={{ display: 'flex', borderBottom: `1px solid ${T.border}`, padding: '9px 22px' }}>
              <span style={{ fontFamily: T.F, fontSize: 7, color: T.dim, letterSpacing: '0.1em', width: 110, flexShrink: 0, paddingTop: 2 }}>{label}</span>
              <span style={{ fontFamily: T.F, fontSize: 8.5, color: T.mid, letterSpacing: '0.03em', lineHeight: 1.5 }}>{value}</span>
            </div>
          ))}
          <div style={{ padding: '14px 22px', marginTop: 'auto', borderTop: `1px solid ${T.border}` }}>
            <a href="https://digitalcollections.nypl.org/collections/274b79c0-c5b6-012f-1730-58d385a7bc34" target="_blank" rel="noreferrer"
              style={{ fontFamily: T.F, fontSize: 7.5, color: T.bright, letterSpacing: '0.1em', textDecoration: 'none', borderBottom: `1px solid ${T.mid}`, paddingBottom: 2 }}>
              ↗ OPEN IN NYPL DIGITAL COLLECTIONS
            </a>
          </div>
        </div>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: T.bg, position: 'relative' }}>
          <span style={{ position: 'absolute', top: 14, left: 14, fontFamily: T.F, fontSize: 11, color: T.border, lineHeight: 1 }}>┌</span>
          <span style={{ position: 'absolute', top: 14, right: 14, fontFamily: T.F, fontSize: 11, color: T.border, lineHeight: 1 }}>┐</span>
          <span style={{ position: 'absolute', bottom: 14, left: 14, fontFamily: T.F, fontSize: 11, color: T.border, lineHeight: 1 }}>└</span>
          <span style={{ position: 'absolute', bottom: 14, right: 14, fontFamily: T.F, fontSize: 11, color: T.border, lineHeight: 1 }}>┘</span>
          <img src={src} alt="" style={{ maxWidth: 'calc(100% - 56px)', maxHeight: 'calc(100% - 56px)', objectFit: 'contain', display: 'block' }} />
        </div>
      </div>
    </div>
  )
}

// ─── Terminal gallery card ─────────────────────────────────────────────────────
function TerminalNyplCard({ imageID, index, onSelect }) {
  const src = nyplImg(imageID, 'r')
  const [loaded, setLoaded] = useState(false)
  const [hov, setHov] = useState(false)

  return (
    <div onClick={() => onSelect(imageID)} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{ display: 'flex', flexDirection: 'column', background: T.bg, cursor: 'pointer', outline: hov ? `1px solid ${T.bright}` : `1px solid ${T.border}`, transition: 'outline-color 0.12s' }}>
      <div style={{ display: 'flex', padding: '4px 8px', borderBottom: `1px solid ${T.border}` }}>
        <span style={{ fontFamily: T.F, fontSize: 7, color: hov ? T.bright : T.mid, letterSpacing: '0.1em', transition: 'color 0.1s' }}>
          {String(index + 1).padStart(3, '0')}
        </span>
      </div>
      <div style={{ aspectRatio: '3/4', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 8, background: loaded ? T.bg : T.hover, position: 'relative' }}>
        {!loaded && <span style={{ position: 'absolute', fontFamily: T.F, fontSize: 8, color: T.dim, letterSpacing: '0.3em' }}>···</span>}
        <img src={src} alt="" onLoad={() => setLoaded(true)} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', opacity: loaded ? 1 : 0, display: 'block' }} />
      </div>
      <div style={{ padding: '4px 8px', borderTop: `1px solid ${T.border}` }}>
        <span style={{ fontFamily: T.F, fontSize: 6.5, color: hov ? T.bright : T.dim, letterSpacing: '0.04em', display: 'block', transition: 'color 0.1s' }}>
          ID: {imageID}
        </span>
      </div>
    </div>
  )
}

// ─── Terminal gallery ─────────────────────────────────────────────────────────
function TerminalNypl() {
  const [selected, setSelected] = useState(null)
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)

  const filtered = query.trim()
    ? IMAGE_IDS.filter(id => id.includes(query.trim()))
    : IMAGE_IDS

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
          <span style={{ fontFamily: T.F, fontSize: 9, color: T.bright, letterSpacing: '0.12em' }}>BOOK JACKETS · NYPL DIGITAL COLLECTIONS</span>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 20, alignItems: 'center' }}>
            <span style={{ fontFamily: T.F, fontSize: 7.5, color: T.mid, letterSpacing: '0.1em' }}>◼ {IMAGE_IDS.length} RECORDS</span>
            {query && <span style={{ fontFamily: T.F, fontSize: 7.5, color: T.bright, letterSpacing: '0.1em' }}>{filtered.length} MATCH</span>}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', padding: '0 20px', borderBottom: `1px solid ${T.border}`, height: 34 }}>
          <span style={{ fontFamily: T.F, fontSize: 10, color: T.mid, marginRight: 10, lineHeight: 1 }}>›</span>
          <input ref={inputRef} type="text" placeholder="FILTER BY IMAGE ID..." value={query} onChange={e => setQuery(e.target.value)}
            style={{ flex: 1, background: 'none', border: 'none', outline: 'none', fontFamily: T.F, fontSize: 8.5, color: T.bright, letterSpacing: '0.08em', caretColor: T.bright }} />
          {query && <button onClick={() => setQuery('')} style={{ fontFamily: T.F, fontSize: 7.5, color: T.dim, background: 'none', border: 'none', cursor: 'pointer', letterSpacing: '0.1em' }}>[CLR]</button>}
        </div>
      </div>
      <div style={{ overflowY: 'auto', flex: 1 }}>
        {filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', fontFamily: T.F, fontSize: 8.5, color: T.dim, letterSpacing: '0.1em' }}>NO RECORDS MATCH "{query}"</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '1px', background: T.border }}>
            {filtered.map((id, i) => <TerminalNyplCard key={id} imageID={id} index={i} onSelect={setSelected} />)}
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
          {filtered.length} / {IMAGE_IDS.length} RECORDS
        </span>
      </div>
      {selected && <TerminalNyplDetail imageID={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}

// ─── Mobile adapter ───────────────────────────────────────────────────────────
function MobileNypl() {
  const items = IMAGE_IDS.map(id => ({
    id,
    imageUrl:    nyplImg(id, 'r'),
    title:       '',
    subtitle:    `NYPL Digital Collections`,
    meta:        [{ label: 'Image ID', value: id }],
    externalUrl: null,
  }))
  return <MobileSwipeView items={items} loading={false} category="nypl" />
}

// ─── Book Jackets page ────────────────────────────────────────────────────────
export default function Nypl() {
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

  // Wheel → pan; ⌘+wheel → zoom (disabled in terminal mode so native scroll works)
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
  }, [])

  // RAF with friction + zoom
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

  if (isMobile)    return <MobileNypl />
  if (isTerminal) return <TerminalNypl />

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
        {IMAGE_IDS.map((id, i) => (
          <NyplCard
            key={id}
            imageID={id}
            x={POSITIONS[i][0]}
            y={POSITIONS[i][1]}
            onClick={setSelected}
          />
        ))}
      </div>

      {selected && <DetailView imageID={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
