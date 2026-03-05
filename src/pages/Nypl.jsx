import { useState, useEffect, useRef, useMemo } from 'react'
import Nav from '../components/Nav.jsx'
import { useTerminal } from '../context/TerminalContext.jsx'

// ─── 100 book jacket imageIDs — NYPL "Collection of book jackets"
// Source: api.repo.nypl.org · Collection 274b79c0-c5b6-012f-1730-58d385a7bc34
// Images served publicly by NYPL Digital Collections
const IMAGE_IDS = [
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
        padding: 48, maxWidth: 840, width: '100%',
      }}>

        {/* image */}
        <div style={{ flexShrink: 0 }}>
          <img src={src} alt=""
            onLoad={() => setImgLoaded(true)}
            style={{
              display: 'block', width: 260, height: 360,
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

// ─── Terminal detail ──────────────────────────────────────────────────────────
function TerminalNyplDetail({ imageID, onClose }) {
  const src = nyplImg(imageID, 'w')
  const F = '"IBM Plex Mono", monospace'

  useEffect(() => {
    const h = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: '#000', display: 'flex', flexDirection: 'column',
    }}>
      <div style={{ borderBottom: '1px solid #fff', flexShrink: 0 }}>
        <div style={{
          padding: '0 20px', height: 42,
          display: 'flex', alignItems: 'center',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}>
          <span style={{ fontFamily: F, fontSize: 9, letterSpacing: '0.12em', color: '#fff' }}>
            BOOK JACKETS · OBJECT REPORT
          </span>
          <span style={{ fontFamily: F, fontSize: 8, color: 'rgba(255,255,255,0.3)', marginLeft: 24, letterSpacing: '0.06em' }}>
            REF: {imageID}
          </span>
          <span style={{ marginLeft: 'auto', fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.1em' }}>
            ◼ RECORD ACTIVE · [ESC] CLOSE
          </span>
        </div>
        <div style={{ padding: '7px 20px', display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.22)', letterSpacing: '0.08em' }}>
            SRC: NEW YORK PUBLIC LIBRARY DIGITAL COLLECTIONS / NYPL.ORG
          </span>
          <span style={{ fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.22)', letterSpacing: '0.08em' }}>
            TYPE: BOOK JACKET · COVER ART
          </span>
        </div>
      </div>

      <div onClick={e => e.stopPropagation()} style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <div style={{
          width: 380, flexShrink: 0,
          borderRight: '1px solid rgba(255,255,255,0.1)',
          overflowY: 'auto', display: 'flex', flexDirection: 'column',
        }}>
          {[
            ['COLLECTION', 'NYPL Book Jackets'],
            ['IMAGE ID',   imageID],
            ['LICENSE',    'Public domain'],
            ['SOURCE',     'NYPL Digital Collections'],
            ['COLLECTION ID', '274b79c0-c5b6-012f-1730-58d385a7bc34'],
          ].map(([label, value]) => (
            <div key={label} style={{
              display: 'flex',
              borderBottom: '1px solid rgba(255,255,255,0.06)',
              padding: '10px 24px',
            }}>
              <span style={{ fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.1em', width: 120, flexShrink: 0, paddingTop: 2 }}>{label}</span>
              <span style={{ fontFamily: F, fontSize: 8.5, color: 'rgba(255,255,255,0.8)', letterSpacing: '0.03em', lineHeight: 1.5 }}>{value}</span>
            </div>
          ))}
          <div style={{ padding: '16px 24px', marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <a
              href="https://digitalcollections.nypl.org/collections/274b79c0-c5b6-012f-1730-58d385a7bc34"
              target="_blank" rel="noreferrer"
              style={{
                fontFamily: F, fontSize: 7.5, color: '#fff',
                letterSpacing: '0.1em',
                textDecoration: 'none', borderBottom: '1px solid rgba(255,255,255,0.3)',
                paddingBottom: 2,
              }}
            >
              ↗ OPEN IN NYPL DIGITAL COLLECTIONS
            </a>
          </div>
        </div>

        <div style={{
          flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: '#000', position: 'relative',
        }}>
          <span style={{ position: 'absolute', top: 16, left: 16, fontFamily: F, fontSize: 10, color: 'rgba(255,255,255,0.1)', lineHeight: 1 }}>┌</span>
          <span style={{ position: 'absolute', top: 16, right: 16, fontFamily: F, fontSize: 10, color: 'rgba(255,255,255,0.1)', lineHeight: 1 }}>┐</span>
          <span style={{ position: 'absolute', bottom: 16, left: 16, fontFamily: F, fontSize: 10, color: 'rgba(255,255,255,0.1)', lineHeight: 1 }}>└</span>
          <span style={{ position: 'absolute', bottom: 16, right: 16, fontFamily: F, fontSize: 10, color: 'rgba(255,255,255,0.1)', lineHeight: 1 }}>┘</span>
          <img src={src} alt="" style={{ maxWidth: 'calc(100% - 64px)', maxHeight: 'calc(100% - 64px)', objectFit: 'contain', display: 'block' }} />
        </div>
      </div>
    </div>
  )
}

// ─── Terminal gallery card ─────────────────────────────────────────────────────
function TerminalNyplCard({ imageID, index, onSelect }) {
  const src = nyplImg(imageID, 'r')
  const [loaded, setLoaded] = useState(false)
  const F = '"IBM Plex Mono", monospace'
  const col = (index % 5) + 1
  const row = String.fromCharCode(65 + Math.floor(index / 5) % 26)

  return (
    <div
      onClick={() => onSelect(imageID)}
      style={{ display: 'flex', flexDirection: 'column', background: '#000', cursor: 'pointer' }}
      onMouseEnter={e => { e.currentTarget.style.outline = '1px solid rgba(255,255,255,0.7)'; e.currentTarget.style.zIndex = '1' }}
      onMouseLeave={e => { e.currentTarget.style.outline = 'none'; e.currentTarget.style.zIndex = '0' }}
    >
      {/* Top strip */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '5px 7px',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
      }}>
        <span style={{ fontFamily: F, fontSize: 7, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.07em' }}>
          {String(index + 1).padStart(3, '0')}
        </span>
        <span style={{ fontFamily: F, fontSize: 7, color: 'rgba(255,255,255,0.15)', letterSpacing: '0.04em' }}>
          [{row}{col}]
        </span>
      </div>

      {/* Portrait image area */}
      <div style={{
        aspectRatio: '3/4',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 10,
        background: loaded ? '#000' : 'rgba(255,255,255,0.015)',
        position: 'relative',
      }}>
        {!loaded && (
          <span style={{ position: 'absolute', fontFamily: F, fontSize: 6, color: 'rgba(255,255,255,0.15)', letterSpacing: '0.1em' }}>···</span>
        )}
        <img
          src={src} alt=""
          onLoad={() => setLoaded(true)}
          style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', opacity: loaded ? 1 : 0, display: 'block' }}
        />
      </div>

      {/* Bottom strip */}
      <div style={{ padding: '5px 7px', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
        <span style={{
          fontFamily: F, fontSize: 6.5, color: 'rgba(255,255,255,0.3)',
          letterSpacing: '0.03em', display: 'block',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {imageID}
        </span>
      </div>
    </div>
  )
}

// ─── Terminal gallery ─────────────────────────────────────────────────────────
function TerminalNypl() {
  const [selected, setSelected] = useState(null)
  const F = '"IBM Plex Mono", monospace'

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#000', color: '#fff', display: 'flex', flexDirection: 'column' }}>
      <Nav />

      {/* System header */}
      <div style={{ marginTop: 42, borderBottom: '1px solid #fff', flexShrink: 0 }}>
        <div style={{
          padding: '10px 20px',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          display: 'flex', alignItems: 'center',
        }}>
          <span style={{ fontFamily: F, fontSize: 9, color: '#fff', letterSpacing: '0.12em' }}>
            ARCHIVE BROWSER · BOOK JACKETS · GALLERY VIEW
          </span>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 24 }}>
            <span style={{ fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em' }}>
              {IMAGE_IDS.length} REC
            </span>
            <span style={{ fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em' }}>
              ◼ INDEXED
            </span>
          </div>
        </div>
        <div style={{ padding: '7px 20px', display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.08em' }}>
            SRC: NEW YORK PUBLIC LIBRARY DIGITAL COLLECTIONS · COLLECTION 274b79c0
          </span>
          <span style={{ fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.08em' }}>
            LIC: PUBLIC DOMAIN
          </span>
        </div>
      </div>

      {/* Gallery grid — scrollable */}
      <div style={{ overflowY: 'auto', flex: 1 }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: '1px',
          background: 'rgba(255,255,255,0.07)',
          padding: '1px',
        }}>
          {IMAGE_IDS.map((id, i) => (
            <TerminalNyplCard key={id} imageID={id} index={i} onSelect={setSelected} />
          ))}
        </div>
      </div>

      {/* Status bar */}
      <div style={{
        borderTop: '1px solid rgba(255,255,255,0.12)',
        padding: '7px 20px',
        display: 'flex', alignItems: 'center', gap: 20,
        flexShrink: 0,
      }}>
        <span style={{ fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.1em' }}>[SCROLL] NAVIGATE</span>
        <span style={{ fontFamily: F, fontSize: 8, color: 'rgba(255,255,255,0.1)' }}>│</span>
        <span style={{ fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.1em' }}>[CLICK] OPEN RECORD</span>
        <span style={{ fontFamily: F, fontSize: 8, color: 'rgba(255,255,255,0.1)' }}>│</span>
        <span style={{ fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.1em' }}>[T] TOGGLE MODE</span>
        <span style={{ marginLeft: 'auto', fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.18)', letterSpacing: '0.08em' }}>
          {IMAGE_IDS.length}/{IMAGE_IDS.length} RECORDS DISPLAYED
        </span>
      </div>

      {selected && <TerminalNyplDetail imageID={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}

// ─── Book Jackets page ────────────────────────────────────────────────────────
export default function Nypl() {
  const { isTerminal } = useTerminal()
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
