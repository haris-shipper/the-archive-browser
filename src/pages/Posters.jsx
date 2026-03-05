import { useState, useEffect, useRef, useMemo } from 'react'
import Nav from '../components/Nav.jsx'
import { useTerminal } from '../context/TerminalContext.jsx'

// ─── Layout constants ─────────────────────────────────────────────────────────
const COLS        = 7
const DISPLAY_W   = 140
const DISPLAY_H   = 190
const GAP         = 28   // px gap between item edges (same across all collection pages)
const COL_GAP     = DISPLAY_W + GAP
const ROW_GAP     = DISPLAY_H + GAP
const ROW_STAGGER = Math.round(COL_GAP / 2)

function imgUrl(id, size = 600) {
  return `https://dms01.dimu.org/image/${id}?dimension=${size}x${size}`
}

function buildFetchUrl(start) {
  return (
    'https://api.dimu.org/api/solr/select?q=affisch&rows=10&wt=json&api.key=demo' +
    `&start=${start}` +
    '&fq=artifact.hasPictures:true' +
    '&fq=' + encodeURIComponent('artifact.type:(Thing OR "Fine Art")') +
    '&fq=' + encodeURIComponent('artifact.ingress.license:("CC by" OR "CC pdm" OR "CC by-sa" OR "CC0")')
  )
}

function jitter(i, salt, range) {
  return ((i * salt + i * i * 7) % (range * 2 + 1)) - range
}

function computeLayout(count) {
  if (count === 0) return { positions: [], W: 1200, H: 900 }
  const positions = Array.from({ length: count }, (_, i) => {
    const col = i % COLS
    const row = Math.floor(i / COLS)
    return [
      col * COL_GAP + (row % 2 === 0 ? 0 : ROW_STAGGER) + jitter(i, 31, 12),
      row * ROW_GAP + jitter(i, 17, 9),
    ]
  })
  const W = (COLS - 1) * COL_GAP + ROW_STAGGER + DISPLAY_W + 80
  const H = (Math.ceil(count / COLS) - 1) * ROW_GAP + DISPLAY_H + 80
  return { positions, W, H }
}

// ─── Poster card ──────────────────────────────────────────────────────────────
function PosterCard({ doc, x, y, onClick }) {
  const id  = doc['artifact.defaultMediaIdentifier']
  const src = id ? imgUrl(id, 500) : null
  const [loaded, setLoaded] = useState(false)

  return (
    <div
      onClick={() => loaded && onClick(doc)}
      style={{
        position: 'absolute', left: x, top: y,
        opacity: loaded ? 1 : 0,
        transition: 'opacity 0.5s ease, transform 0.2s ease',
        cursor: loaded ? 'pointer' : 'default',
        width: DISPLAY_W, height: DISPLAY_H,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
      onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.06)'}
      onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
    >
      {src && (
        <img
          src={src} alt=""
          onLoad={() => setLoaded(true)}
          draggable={false}
          style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', display: 'block', userSelect: 'none' }}
        />
      )}
    </div>
  )
}

// ─── Detail overlay ───────────────────────────────────────────────────────────
function DetailView({ doc, onClose }) {
  const id  = doc['artifact.defaultMediaIdentifier']
  const src = id ? imgUrl(id, 1200) : null
  const [imgLoaded, setImgLoaded] = useState(false)

  useEffect(() => {
    const h = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  const title    = doc['artifact.ingress.title'] || ''
  const desc     = doc['artifact.ingress.description'] || ''
  const subjects = (doc['artifact.ingress.subjects'] || [])
                     .filter(s => s.toLowerCase() !== 'affisch')
  const license  = (doc['artifact.ingress.license'] || []).join(', ')
  const museum   = doc['identifier.owner'] || ''
  const catalogId = doc['identifier.id'] || ''
  const dimension = doc['artifact.defaultPictureDimension'] || ''
  const updated  = doc['artifact.updatedDate']?.slice(0, 10) || ''
  const uniqueId = doc['artifact.uniqueId'] || ''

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

        {/* poster image */}
        <div style={{ flexShrink: 0 }}>
          {src && (
            <img src={src} alt=""
              onLoad={() => setImgLoaded(true)}
              style={{
                display: 'block', width: 240, height: 320,
                objectFit: 'contain', objectPosition: 'top center',
                opacity: imgLoaded ? 1 : 0, transition: 'opacity 0.4s ease',
              }}
            />
          )}
        </div>

        {/* metadata */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, flex: 1 }}>
          <p style={{
            fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 300,
            color: 'var(--text-primary)', lineHeight: 1.6,
          }}>
            {title || '—'}
          </p>

          {desc && (
            <p style={{
              fontFamily: 'var(--font-sans)', fontSize: 11, fontWeight: 300,
              color: 'var(--text-muted)', lineHeight: 1.7, maxWidth: 320,
            }}>
              {desc}
            </p>
          )}

          {subjects.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {subjects.map(s => (
                <span key={s} style={{
                  fontFamily: 'var(--font-mono)', fontSize: 8,
                  color: 'var(--text-muted)', letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  border: '1px solid var(--border)', padding: '3px 7px',
                }}>
                  {s}
                </span>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {[
              ['Museum',     museum],
              ['Catalog ID', catalogId],
              ['Scan',       dimension ? dimension + ' px' : ''],
              ['License',    license],
              ['Updated',    updated],
            ].filter(([, v]) => v).map(([label, value]) => (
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

          {uniqueId && (
            <a
              href={`https://digitaltmuseum.se/${uniqueId}`}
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
              Open in Digitaltmuseum →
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

// ─── Terminal detail ──────────────────────────────────────────────────────────
function TerminalPosterDetail({ doc, onClose }) {
  const id  = doc['artifact.defaultMediaIdentifier']
  const src = id ? imgUrl(id, 1200) : null
  const F = '"IBM Plex Mono", monospace'

  const title    = doc['artifact.ingress.title'] || ''
  const desc     = doc['artifact.ingress.description'] || ''
  const subjects = (doc['artifact.ingress.subjects'] || []).filter(s => s.toLowerCase() !== 'affisch')
  const license  = (doc['artifact.ingress.license'] || []).join(', ')
  const museum   = doc['identifier.owner'] || ''
  const catalogId = doc['identifier.id'] || ''
  const dimension = doc['artifact.defaultPictureDimension'] || ''
  const updated  = doc['artifact.updatedDate']?.slice(0, 10) || ''
  const uniqueId = doc['artifact.uniqueId'] || ''

  useEffect(() => {
    const h = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  const rows = [
    ['MUSEUM',     museum],
    ['CATALOG ID', catalogId],
    ['SCAN',       dimension ? dimension + ' px' : ''],
    ['LICENSE',    license],
    ['SUBJECTS',   subjects.join(', ')],
    ['UPDATED',    updated],
  ].filter(([, v]) => v)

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
            POSTERS · OBJECT REPORT
          </span>
          <span style={{ fontFamily: F, fontSize: 8, color: 'rgba(255,255,255,0.3)', marginLeft: 24, letterSpacing: '0.06em' }}>
            REF: {catalogId}
          </span>
          <span style={{ marginLeft: 'auto', fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.1em' }}>
            ◼ RECORD ACTIVE · [ESC] CLOSE
          </span>
        </div>
        <div style={{ padding: '7px 20px', display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.22)', letterSpacing: '0.08em' }}>
            SRC: DIGITALTMUSEUM / DIMU.ORG
          </span>
          <span style={{ fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.22)', letterSpacing: '0.08em' }}>
            TYPE: POSTER · AFFISCH
          </span>
        </div>
      </div>

      <div onClick={e => e.stopPropagation()} style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <div style={{
          width: 380, flexShrink: 0,
          borderRight: '1px solid rgba(255,255,255,0.1)',
          overflowY: 'auto', display: 'flex', flexDirection: 'column',
        }}>
          {(title || desc) && (
            <div style={{ padding: '20px 24px 18px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              {title && <p style={{ fontFamily: F, fontSize: 12, color: '#fff', lineHeight: 1.5, margin: '0 0 10px' }}>{title}</p>}
              {desc && <p style={{ fontFamily: F, fontSize: 8.5, color: 'rgba(255,255,255,0.5)', lineHeight: 1.6, margin: 0 }}>{desc}</p>}
            </div>
          )}
          {rows.map(([label, value]) => (
            <div key={label} style={{
              display: 'flex',
              borderBottom: '1px solid rgba(255,255,255,0.06)',
              padding: '10px 24px',
            }}>
              <span style={{ fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.1em', width: 100, flexShrink: 0, paddingTop: 2 }}>{label}</span>
              <span style={{ fontFamily: F, fontSize: 8.5, color: 'rgba(255,255,255,0.8)', letterSpacing: '0.03em', lineHeight: 1.5 }}>{value}</span>
            </div>
          ))}
          {uniqueId && (
            <div style={{ padding: '16px 24px', marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
              <a
                href={`https://digitaltmuseum.se/${uniqueId}`}
                target="_blank" rel="noreferrer"
                style={{
                  fontFamily: F, fontSize: 7.5, color: '#fff',
                  letterSpacing: '0.1em',
                  textDecoration: 'none', borderBottom: '1px solid rgba(255,255,255,0.3)',
                  paddingBottom: 2,
                }}
              >
                ↗ OPEN IN DIGITALTMUSEUM
              </a>
            </div>
          )}
        </div>

        <div style={{
          flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: '#000', position: 'relative',
        }}>
          <span style={{ position: 'absolute', top: 16, left: 16, fontFamily: F, fontSize: 10, color: 'rgba(255,255,255,0.1)', lineHeight: 1 }}>┌</span>
          <span style={{ position: 'absolute', top: 16, right: 16, fontFamily: F, fontSize: 10, color: 'rgba(255,255,255,0.1)', lineHeight: 1 }}>┐</span>
          <span style={{ position: 'absolute', bottom: 16, left: 16, fontFamily: F, fontSize: 10, color: 'rgba(255,255,255,0.1)', lineHeight: 1 }}>└</span>
          <span style={{ position: 'absolute', bottom: 16, right: 16, fontFamily: F, fontSize: 10, color: 'rgba(255,255,255,0.1)', lineHeight: 1 }}>┘</span>
          {src && <img src={src} alt="" style={{ maxWidth: 'calc(100% - 64px)', maxHeight: 'calc(100% - 64px)', objectFit: 'contain', display: 'block' }} />}
        </div>
      </div>
    </div>
  )
}

// ─── Terminal gallery card ─────────────────────────────────────────────────────
function TerminalPosterCard({ doc, index, onSelect }) {
  const id  = doc['artifact.defaultMediaIdentifier']
  const src = id ? imgUrl(id, 300) : null
  const title = doc['artifact.ingress.title'] || ''
  const museum = doc['identifier.owner'] || ''
  const [loaded, setLoaded] = useState(false)
  const F = '"IBM Plex Mono", monospace'
  const col = (index % 5) + 1
  const row = String.fromCharCode(65 + Math.floor(index / 5) % 26)

  return (
    <div
      onClick={() => onSelect(doc)}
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
        {src && (
          <img
            src={src} alt=""
            onLoad={() => setLoaded(true)}
            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', opacity: loaded ? 1 : 0, display: 'block' }}
          />
        )}
      </div>

      {/* Bottom strip: title + museum */}
      <div style={{ padding: '5px 7px', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
        <span style={{
          fontFamily: F, fontSize: 6.5, color: 'rgba(255,255,255,0.55)',
          letterSpacing: '0.02em', display: 'block',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {title || '—'}
        </span>
        {museum && (
          <span style={{
            fontFamily: F, fontSize: 6, color: 'rgba(255,255,255,0.2)',
            letterSpacing: '0.04em', display: 'block',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            marginTop: 2,
          }}>
            {museum}
          </span>
        )}
      </div>
    </div>
  )
}

// ─── Terminal gallery ─────────────────────────────────────────────────────────
function TerminalPosters({ posters, loading }) {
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
            ARCHIVE BROWSER · POSTERS · GALLERY VIEW
          </span>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 24 }}>
            <span style={{ fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em' }}>
              {loading ? '— REC' : `${posters.length} REC`}
            </span>
            <span style={{ fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em' }}>
              {loading ? '◌ LOADING' : '◼ INDEXED'}
            </span>
          </div>
        </div>
        <div style={{ padding: '7px 20px', display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.08em' }}>
            SRC: DIGITALTMUSEUM · DIMU.ORG · NORDIC MUSEUM NETWORK
          </span>
          <span style={{ fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.08em' }}>
            LIC: CC-BY · CC-BY-SA · CC0 · PDM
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
          {posters.map((doc, i) => (
            <TerminalPosterCard key={doc['artifact.uuid']} doc={doc} index={i} onSelect={setSelected} />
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
          {loading ? '— / — RECORDS' : `${posters.length}/${posters.length} RECORDS DISPLAYED`}
        </span>
      </div>

      {selected && <TerminalPosterDetail doc={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}

// ─── Posters page ─────────────────────────────────────────────────────────────
export default function Posters() {
  const { isTerminal } = useTerminal()
  const [posters,  setPosters]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [selected, setSelected] = useState(null)

  const pos       = useRef({ x: 0, y: 0 })
  const vel       = useRef({ x: 0, y: 0 })
  const zoomRef   = useRef(1)
  const rafRef    = useRef(null)
  const gridRef   = useRef(null)
  const boundsRef = useRef({ maxX: 600, maxY: 450 })

  const { positions, W, H } = useMemo(() => computeLayout(posters.length), [posters.length])

  // Update scroll bounds when data arrives
  useEffect(() => {
    boundsRef.current = { maxX: W / 2 + 80, maxY: H / 2 + 80 }
  }, [W, H])

  // Fetch posters from API
  useEffect(() => {
    const starts = [0, 10, 20, 30, 40, 50, 60, 70]
    Promise.all(
      starts.map(start =>
        fetch(buildFetchUrl(start))
          .then(r => r.json())
          .then(d => d.response?.docs || [])
          .catch(() => [])
      )
    ).then(pages => {
      const all  = pages.flat()
      const seen = new Set()
      const unique = all.filter(d => {
        const id = d['artifact.uuid']
        if (!id || seen.has(id) || !d['artifact.defaultMediaIdentifier']) return false
        seen.add(id)
        return true
      })
      setPosters(unique)
      setLoading(false)
    })
  }, [])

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
      const { maxX, maxY } = boundsRef.current
      if (pos.current.x >  maxX) { pos.current.x =  maxX; vel.current.x *= -0.25 }
      if (pos.current.x < -maxX) { pos.current.x = -maxX; vel.current.x *= -0.25 }
      if (pos.current.y >  maxY) { pos.current.y =  maxY; vel.current.y *= -0.25 }
      if (pos.current.y < -maxY) { pos.current.y = -maxY; vel.current.y *= -0.25 }
      if (gridRef.current) {
        gridRef.current.style.transform =
          `translate(calc(-50% + ${pos.current.x}px), calc(-50% + ${pos.current.y}px)) scale(${zoomRef.current})`
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  if (isTerminal) return <TerminalPosters posters={posters} loading={loading} />

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <Nav />

      {/* canvas */}
      <div ref={gridRef} style={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%,-50%)',
        width: W, height: H,
        willChange: 'transform',
        marginTop: 30,
      }}>
        {posters.map((doc, i) => (
          <PosterCard
            key={doc['artifact.uuid']}
            doc={doc}
            x={positions[i]?.[0] ?? 0}
            y={positions[i]?.[1] ?? 0}
            onClick={setSelected}
          />
        ))}
      </div>

      {selected && <DetailView doc={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
