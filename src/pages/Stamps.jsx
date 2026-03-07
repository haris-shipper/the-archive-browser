import { useState, useEffect, useRef, useMemo } from 'react'
import Nav from '../components/Nav.jsx'
import { useRemovedBg } from '../components/useRemovedBg.js'
import { useTerminal } from '../context/TerminalContext.jsx'
import { useMobile } from '../hooks/useMobile.js'
import MobileSwipeView from '../components/MobileSwipeView.jsx'

// ─── Layout constants ─────────────────────────────────────────────────────────
const COLS        = 9
const ITEM_W      = 148
const ITEM_H      = 148
const GAP         = 28
const COL_GAP     = ITEM_W + GAP
const ROW_GAP     = ITEM_H + GAP
const ROW_STAGGER = Math.round(COL_GAP / 2)

function imgUrl(id, size = 600) {
  return `https://dms01.dimu.org/image/${id}?dimension=${size}x${size}`
}

// ─── Fetch from S-TEK (Gösta Bodman Archive) — 50 per page ───────────────────
function buildFetchUrl(start) {
  return (
    'https://api.dimu.org/api/solr/select?' +
    'q=' + encodeURIComponent('filateli') +
    '&rows=50&wt=json&api.key=demo' +
    `&start=${start}` +
    '&fq=' + encodeURIComponent('identifier.owner:S-TEK') +
    '&fq=artifact.hasPictures:true' +
    '&fq=' + encodeURIComponent('artifact.ingress.license:("CC by" OR "CC pdm" OR "CC by-sa" OR "CC0")')
  )
}

function jitter(i, salt, range) {
  return ((i * salt + i * i * 7) % (range * 2 + 1)) - range
}

function computeLayout(count) {
  if (count === 0) return { positions: [], W: 1600, H: 900 }
  const positions = Array.from({ length: count }, (_, i) => {
    const col = i % COLS
    const row = Math.floor(i / COLS)
    return [
      col * COL_GAP + (row % 2 === 0 ? 0 : ROW_STAGGER) + jitter(i, 31, 12),
      row * ROW_GAP + jitter(i, 17, 9),
    ]
  })
  const W = (COLS - 1) * COL_GAP + ROW_STAGGER + ITEM_W + 80
  const H = (Math.ceil(count / COLS) - 1) * ROW_GAP + ITEM_H + 80
  return { positions, W, H }
}

// ─── Stamp card ───────────────────────────────────────────────────────────────
function StampCard({ doc, x, y, onClick }) {
  const id        = doc['artifact.defaultMediaIdentifier']
  const src       = imgUrl(id, 500)
  const processed = useRemovedBg(src)

  return (
    <div
      onClick={() => processed && onClick(doc)}
      style={{
        position: 'absolute', left: x, top: y,
        opacity: processed ? 1 : 0,
        transition: 'opacity 0.5s ease, transform 0.2s ease',
        cursor: processed ? 'pointer' : 'default',
      }}
      onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.07)'}
      onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
    >
      <img
        src={processed || src} alt=""
        style={{ display: 'block', width: ITEM_W, height: ITEM_H, objectFit: 'contain' }}
      />
    </div>
  )
}

// ─── Detail overlay ───────────────────────────────────────────────────────────
function DetailView({ doc, onClose }) {
  const id        = doc['artifact.defaultMediaIdentifier']
  const src       = imgUrl(id, 1000)
  const processed = useRemovedBg(src, 36)

  const title     = doc['artifact.ingress.title'] || ''
  const subjects  = (doc['artifact.ingress.subjects'] || [])
                      .filter(s => !['filateli', 'frimärke'].includes(s.toLowerCase()))
  const license   = (doc['artifact.ingress.license'] || []).join(', ')
  const catalogId = doc['identifier.id'] || ''
  const dimension = doc['artifact.defaultPictureDimension'] || ''
  const updated   = doc['artifact.updatedDate']?.slice(0, 10) || ''
  const uniqueId  = doc['artifact.uniqueId'] || ''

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

        {/* stamp image */}
        <div style={{ flexShrink: 0 }}>
          <img src={processed || src} alt="" style={{
            display: 'block', width: 560, height: 560,
            objectFit: 'contain', objectPosition: 'top center',
            opacity: processed ? 1 : 0, transition: 'opacity 0.4s ease',
          }} />
        </div>

        {/* metadata */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, flex: 1 }}>
          <p style={{
            fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 300,
            color: 'var(--text-primary)', lineHeight: 1.6,
          }}>
            {title || '—'}
          </p>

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
              ['Collection', 'Gösta Bodmans Archive'],
              ['Museum',     'Tekniska museet (S-TEK)'],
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

// ─── Terminal palette ─────────────────────────────────────────────────────────
const T = {
  bg:     '#000',
  bright: '#a0e060',
  mid:    '#507830',
  dim:    '#2a4018',
  border: '#192e10',
  hover:  'rgba(100,200,50,0.07)',
  F:      '"IBM Plex Mono", monospace',
}

// ─── Terminal detail ──────────────────────────────────────────────────────────
function TerminalStampDetail({ doc, onClose }) {
  const id        = doc['artifact.defaultMediaIdentifier']
  const src       = imgUrl(id, 1000)
  const title     = doc['artifact.ingress.title'] || ''
  const subjects  = (doc['artifact.ingress.subjects'] || [])
                      .filter(s => !['filateli', 'frimärke'].includes(s.toLowerCase()))
  const license   = (doc['artifact.ingress.license'] || []).join(', ')
  const catalogId = doc['identifier.id'] || ''
  const dimension = doc['artifact.defaultPictureDimension'] || ''
  const updated   = doc['artifact.updatedDate']?.slice(0, 10) || ''
  const uniqueId  = doc['artifact.uniqueId'] || ''

  useEffect(() => {
    const h = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  const rows = [
    ['COLLECTION', 'Gösta Bodmans Archive'],
    ['MUSEUM',     'Tekniska museet (S-TEK)'],
    ['CATALOG ID', catalogId],
    ['SCAN',       dimension ? dimension + ' px' : ''],
    ['LICENSE',    license],
    ['SUBJECTS',   subjects.join(', ')],
    ['UPDATED',    updated],
  ].filter(([, v]) => v)

  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: T.bg, display: 'flex', flexDirection: 'column',
    }}>
      {/* Header */}
      <div style={{ borderBottom: `1px solid ${T.bright}`, flexShrink: 0 }}>
        <div style={{
          padding: '0 20px', height: 40,
          display: 'flex', alignItems: 'center', gap: 20,
          borderBottom: `1px solid ${T.border}`,
        }}>
          <span style={{ fontFamily: T.F, fontSize: 9, letterSpacing: '0.12em', color: T.bright }}>
            STAMPS · OBJECT REPORT
          </span>
          <span style={{ fontFamily: T.F, fontSize: 8, color: T.mid, letterSpacing: '0.06em' }}>
            REF: {catalogId || '—'}
          </span>
          <span style={{ marginLeft: 'auto', fontFamily: T.F, fontSize: 7.5, color: T.dim, letterSpacing: '0.1em' }}>
            ● RECORD OPEN · [ESC] BACK
          </span>
        </div>
        <div style={{ padding: '6px 20px', display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: T.F, fontSize: 7, color: T.dim, letterSpacing: '0.08em' }}>
            SRC: GÖSTA BODMANS ARCHIVE / TEKNISKA MUSEET S-TEK / STOCKHOLM, SE
          </span>
          <span style={{ fontFamily: T.F, fontSize: 7, color: T.dim, letterSpacing: '0.08em' }}>
            TYPE: PHILATELIC · FILATELI
          </span>
        </div>
      </div>

      <div onClick={e => e.stopPropagation()} style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Metadata panel */}
        <div style={{
          width: 360, flexShrink: 0,
          borderRight: `1px solid ${T.border}`,
          overflowY: 'auto', display: 'flex', flexDirection: 'column',
        }}>
          {title && (
            <div style={{ padding: '18px 22px 16px', borderBottom: `1px solid ${T.border}` }}>
              <p style={{ fontFamily: T.F, fontSize: 13, color: T.bright, lineHeight: 1.5, margin: 0 }}>
                {title}
              </p>
            </div>
          )}
          {rows.map(([label, value]) => (
            <div key={label} style={{
              display: 'flex', borderBottom: `1px solid ${T.border}`, padding: '9px 22px',
            }}>
              <span style={{ fontFamily: T.F, fontSize: 7, color: T.dim, letterSpacing: '0.1em', width: 90, flexShrink: 0, paddingTop: 2 }}>{label}</span>
              <span style={{ fontFamily: T.F, fontSize: 8.5, color: T.mid, letterSpacing: '0.03em', lineHeight: 1.5 }}>{value}</span>
            </div>
          ))}
          {uniqueId && (
            <div style={{ padding: '14px 22px', marginTop: 'auto', borderTop: `1px solid ${T.border}` }}>
              <a href={`https://digitaltmuseum.se/${uniqueId}`} target="_blank" rel="noreferrer"
                style={{ fontFamily: T.F, fontSize: 7.5, color: T.bright, letterSpacing: '0.1em', textDecoration: 'none', borderBottom: `1px solid ${T.mid}`, paddingBottom: 2 }}>
                ↗ OPEN IN DIGITALTMUSEUM
              </a>
            </div>
          )}
        </div>

        {/* Image panel */}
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
function TerminalStampCard({ doc, index, onSelect }) {
  const id    = doc['artifact.defaultMediaIdentifier']
  const src   = imgUrl(id, 300)
  const title = doc['artifact.ingress.title'] || ''
  const [loaded, setLoaded] = useState(false)
  const [hov, setHov] = useState(false)

  return (
    <div
      onClick={() => onSelect(doc)}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', flexDirection: 'column', background: T.bg, cursor: 'pointer',
        outline: hov ? `1px solid ${T.bright}` : `1px solid ${T.border}`,
        transition: 'outline-color 0.12s',
      }}
    >
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '4px 8px', borderBottom: `1px solid ${T.border}`,
      }}>
        <span style={{ fontFamily: T.F, fontSize: 7, color: hov ? T.bright : T.mid, letterSpacing: '0.1em', transition: 'color 0.1s' }}>
          {String(index + 1).padStart(3, '0')}
        </span>
      </div>

      <div style={{ aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 8, background: loaded ? T.bg : T.hover, position: 'relative' }}>
        {!loaded && <span style={{ position: 'absolute', fontFamily: T.F, fontSize: 8, color: T.dim, letterSpacing: '0.3em' }}>···</span>}
        <img src={src} alt="" onLoad={() => setLoaded(true)}
          style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', opacity: loaded ? 1 : 0, display: 'block' }} />
      </div>

      <div style={{ padding: '4px 8px', borderTop: `1px solid ${T.border}` }}>
        <span style={{ fontFamily: T.F, fontSize: 6.5, color: hov ? T.bright : T.mid, letterSpacing: '0.03em', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', transition: 'color 0.1s' }}>
          {title || id}
        </span>
      </div>
    </div>
  )
}

// ─── Terminal gallery ─────────────────────────────────────────────────────────
function TerminalStamps({ stamps, loading }) {
  const [selected, setSelected] = useState(null)
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)

  const filtered = query.trim()
    ? stamps.filter(d => {
        const q = query.toLowerCase()
        return (d['artifact.ingress.title'] || '').toLowerCase().includes(q) ||
               (d['artifact.ingress.subjects'] || []).some(s => s.toLowerCase().includes(q)) ||
               (d['identifier.id'] || '').toLowerCase().includes(q)
      })
    : stamps

  useEffect(() => {
    const h = e => { if (e.key === 'Escape' && !selected) { setQuery(''); inputRef.current?.focus() } }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [selected])

  return (
    <div style={{ position: 'fixed', inset: 0, background: T.bg, color: T.bright, display: 'flex', flexDirection: 'column' }}>
      <Nav />

      {/* Header */}
      <div style={{ marginTop: 40, borderBottom: `2px solid ${T.bright}`, flexShrink: 0 }}>
        <div style={{ padding: '8px 20px', borderBottom: `1px solid ${T.border}`, display: 'flex', alignItems: 'center' }}>
          <span style={{ fontFamily: T.F, fontSize: 9, color: T.bright, letterSpacing: '0.12em' }}>
            STAMPS · GÖSTA BODMANS ARCHIVE
          </span>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 20, alignItems: 'center' }}>
            <span style={{ fontFamily: T.F, fontSize: 7.5, color: loading ? T.dim : T.mid, letterSpacing: '0.1em' }}>
              {loading ? '◌ INDEXING...' : `◼ ${stamps.length} RECORDS`}
            </span>
            {!loading && query && (
              <span style={{ fontFamily: T.F, fontSize: 7.5, color: T.bright, letterSpacing: '0.1em' }}>
                {filtered.length} MATCH
              </span>
            )}
          </div>
        </div>
        {/* Search bar */}
        <div style={{ display: 'flex', alignItems: 'center', padding: '0 20px', borderBottom: `1px solid ${T.border}`, height: 34 }}>
          <span style={{ fontFamily: T.F, fontSize: 10, color: T.mid, marginRight: 10, lineHeight: 1 }}>›</span>
          <input
            ref={inputRef}
            type="text"
            placeholder="FILTER BY TITLE, SUBJECT, OR CATALOG ID..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            style={{
              flex: 1, background: 'none', border: 'none', outline: 'none',
              fontFamily: T.F, fontSize: 8.5, color: T.bright,
              letterSpacing: '0.08em', caretColor: T.bright,
            }}
          />
          {query && (
            <button onClick={() => setQuery('')} style={{ fontFamily: T.F, fontSize: 7.5, color: T.dim, background: 'none', border: 'none', cursor: 'pointer', letterSpacing: '0.1em' }}>
              [CLR]
            </button>
          )}
        </div>
      </div>

      {/* Grid */}
      <div style={{ overflowY: 'auto', flex: 1 }}>
        {filtered.length === 0 && !loading ? (
          <div style={{ padding: 40, textAlign: 'center', fontFamily: T.F, fontSize: 8.5, color: T.dim, letterSpacing: '0.1em' }}>
            NO RECORDS MATCH "{query}"
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1px', background: T.border }}>
            {filtered.map((doc, i) => (
              <TerminalStampCard key={doc['artifact.uuid']} doc={doc} index={i} onSelect={setSelected} />
            ))}
          </div>
        )}
      </div>

      {/* Status bar */}
      <div style={{ borderTop: `1px solid ${T.border}`, padding: '5px 20px', display: 'flex', alignItems: 'center', gap: 20, flexShrink: 0 }}>
        <span style={{ fontFamily: T.F, fontSize: 7, color: T.dim, letterSpacing: '0.1em' }}>[SCROLL] BROWSE</span>
        <span style={{ fontFamily: T.F, fontSize: 7, color: T.border }}>│</span>
        <span style={{ fontFamily: T.F, fontSize: 7, color: T.dim, letterSpacing: '0.1em' }}>[CLICK] OPEN RECORD</span>
        <span style={{ fontFamily: T.F, fontSize: 7, color: T.border }}>│</span>
        <span style={{ fontFamily: T.F, fontSize: 7, color: T.dim, letterSpacing: '0.1em' }}>[T] VISUAL MODE</span>
        <span style={{ marginLeft: 'auto', fontFamily: T.F, fontSize: 7, color: T.mid, letterSpacing: '0.08em' }}>
          {loading ? 'LOADING ARCHIVE...' : `${filtered.length} / ${stamps.length} RECORDS`}
        </span>
      </div>

      {selected && <TerminalStampDetail doc={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}

// ─── Mobile adapter ───────────────────────────────────────────────────────────
function MobileStamps({ stamps, loading }) {
  const items = stamps.map(doc => {
    const id = doc['artifact.defaultMediaIdentifier']
    return {
      id:       doc['artifact.uuid'],
      imageUrl: imgUrl(id, 900),
      title:    doc['artifact.ingress.title'] || '',
      subtitle: 'Gösta Bodmans Archive · S-TEK',
      meta: [
        { label: 'Catalog ID', value: doc['identifier.id'] || '' },
        { label: 'License',    value: (doc['artifact.ingress.license'] || []).join(', ') },
        { label: 'Subjects',   value: (doc['artifact.ingress.subjects'] || []).filter(s => !['filateli', 'frimärke'].includes(s.toLowerCase())).join(', ') },
        { label: 'Updated',    value: doc['artifact.updatedDate']?.slice(0, 10) || '' },
      ].filter(r => r.value),
      externalUrl: doc['artifact.uniqueId'] ? `https://digitaltmuseum.se/${doc['artifact.uniqueId']}` : null,
    }
  })
  return <MobileSwipeView items={items} loading={loading} category="stamps" />
}

// ─── Stamps page ──────────────────────────────────────────────────────────────
export default function Stamps() {
  const { isTerminal } = useTerminal()
  const isMobile = useMobile()
  const [stamps,   setStamps]   = useState([])
  const [loading,  setLoading]  = useState(true)
  const [selected, setSelected] = useState(null)

  const pos       = useRef({ x: 0, y: 0 })
  const vel       = useRef({ x: 0, y: 0 })
  const zoomRef   = useRef(1)
  const rafRef    = useRef(null)
  const gridRef   = useRef(null)
  const boundsRef = useRef({ maxX: 800, maxY: 600 })

  const { positions, W, H } = useMemo(() => computeLayout(stamps.length), [stamps.length])

  useEffect(() => {
    boundsRef.current = { maxX: W / 2 + 80, maxY: H / 2 + 80 }
  }, [W, H])

  // Fetch 450 stamps — 9 pages × 50
  useEffect(() => {
    const starts = [0, 50, 100, 150, 200, 250, 300, 350, 400]
    Promise.all(
      starts.map(start =>
        fetch(buildFetchUrl(start))
          .then(r => r.json())
          .then(d => d.response?.docs || [])
          .catch(() => [])
      )
    ).then(pages => {
      const seen = new Set()
      const unique = pages.flat().filter(d => {
        const id = d['artifact.uuid']
        if (!id || seen.has(id) || !d['artifact.defaultMediaIdentifier']) return false
        seen.add(id)
        return true
      })
      setStamps(unique)
      setLoading(false)
    })
  }, [])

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

  if (isMobile)    return <MobileStamps stamps={stamps} loading={loading} />
  if (isTerminal) return <TerminalStamps stamps={stamps} loading={loading} />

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
        {stamps.map((doc, i) => (
          <StampCard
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
