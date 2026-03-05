import { useState, useEffect, useRef } from 'react'
import Nav from '../components/Nav.jsx'
import { useRemovedBg } from '../components/useRemovedBg.js'
import { useTerminal } from '../context/TerminalContext.jsx'

// ─── 150 unique stamps — Gösta Bodmans Archive, S-TEK ────────────────────────
const STAMPS = [
  '02348wRzWvWN', '03348wRzWvWM', '019EBwjWsCaYF', '03347Tgmc81e', '02348wRzWvS4',
  '019EBwErqB4nh', '019EBwErqAjcQ', '019EBwErqC5Jx', '019EBwErqAjJg', '019EBwErqB51u',
  '019EBwErqB56P', '02347Tgmb7wp',  '019EBwErqCQZe', '019EBwErrdP7u', '019EBwErrdNy2',
  '019EBwErqBQCG', '019EBwErqBQeh', '019EBwErqBjg7', '019EBwErqC5Jr', '019EBwErqAjcU',
  '019EE6iyUf3Vq', '019EE6iyUf3M5', '019EE6iyUeiAs', '019EE6iyUeiAt', '019EE6iyUeiAm',
  '02348wRy5HDT',  '019EE6iyUeiAo', '019EE6iyUeiFD', '019EE6iyUeiFG', '019EE6iyUeiQ4',
  '019EE6iyUf3j5', '019EE6iyUf3aP', '019EE6iyUf3oc', '019EE6iyUei6P', '019EE6iyUf3ei',
  '019EE6iyUf3od', '019EE6iyUf3t3', '019EE6iyUf3su', '019EE6iyUf3ob', '019EE6is639R1',
  '019EE6is63A2R', '019EE6is639Va', '019EE6is63A2U', '019EE6is63V8B', '019EE6iyUeiAj',
  '019EE7idTgniW', '019EE7idTgnny', '019EE7idTgnwi', '019EE7idTgnsJ', '019EBwErqBQoX', // fixed duplicate
  '03348wRzYGHN', '03347TTgXTas', '03347TgmcTsX', '03347TTgXTpC', '03347TTkzRVf',
  '02347TTgXTHH', '02347TgmcTeM', '019EBvkRkmvz8', '02348wRy5HDY', '03348wRy4xGY',
  '019EE5jmsdsBe', '019EE5jmsdrxQ', '019EE5jmsds2u', '019EE5jmsdsVP', '019EE5jmsdXdL',
  '019EE5jmsdXYt', '019EE5jmsdXQ9', '019EE5jmsdXQ6', '019EE5jmsdXKj', '019EE5jmsdXdJ',
  '019EE5jmsdXvw', '019EE5jmsdXrf', '019EE5jmsdXvz', '019EE5jmsdrxW', '019EE5jmsds7L',
  '019EE5jmsds2q', '019EE5jmsdsLU', '019EE6iygVbkc', '019EE5jmrBDyx', '019EE5jmrBZYJ',
  '019EE5jmrBtsJ', '019EE6iygVwTi', '019EE5jmphuWa', '019EE5jmphuWc', '019EE5jmr8s5V',
  '019EE5jmphufN', '019EE5jmphujv', '019EE5jmphupJ', '03347TTkz6Es',  '019EE5jmscrSJ',
  '019EE5jmscrSF', '019EE5jmrBZYK', '019EE5jmrBtZf', '019EE5jmrBtiV', '019EE5jmscrfX',
  '019EE5jmrBu6Z', '019EE5jmrBtsP', '019EE5jmrBtQo', '019EE5jmrBtQq', '019EE5jmrBtZk',
  '019EE5jmrBu2C', '019EE5jmrBtwh', '019EE5jmrBtwp', '019EE5jmscrjs', '019EE5jmscrSD',
  '019EE5jmscrb8', '019EE5jmsdBv8', '019EE5jmsdCDm', '019EE5jmsdC9M', '019EE5jmsdCT7',
  '019EE6is62pYS', '019EE6is63UyN', '02347TTgYTxJ',  '019EE6is639R8', '019EBwErqAjgo',
  '019EBwErqAjcP', '019EBwErqB4du', '019EBwErqB4wT', '019EE6iyUeiUR', '019EBwErqB5Kd',
  '019EE6iyUf3Vu', '019EBwErqBQj7', '019EBwErqBk4C', '019EBwErqBjuM', '019EBwErqC5Tk',
  '019EBwErqC5Y7', '019EE6iyUeiUV', '019EBwErqAjJh', '019EE6iyUeiUX', '019EE6iyUf3aF',
  '019EE6iyUf3ef', '019EE6iyUeiKh', '019EE6iyUeiQ1', '019EE6iyUeiKe', '019EE6iyUeiKf',
  '019EBwErqB4wX', '019EBwErqBQ7m', '019EBwErqBk8g', '019EBwErrdP3P', '019EBwErqBQaF',
  '019EE6iyUf3ep', '019EBwErqC5EU', '019EBwErqBQei', '019EBwErqC5Tn', '019EBwErqBQVo',
  '019EBwErqBjg3', '019EBwErqBQoW', '019EBwErqBQGZ', '019EBwErqBQaL', '019EBwErqBjbg',
]

function imgUrl(id, size = 600) {
  return `https://dms01.dimu.org/image/${id}?dimension=${size}x${size}`
}

// ─── Scatter layout ───────────────────────────────────────────────────────────
const COLS       = 9
const ITEM_W     = 148
const ITEM_H     = 148
const GAP        = 28   // px gap between item edges (same across all collection pages)
const COL_GAP    = ITEM_W + GAP
const ROW_GAP    = ITEM_H + GAP
const ROW_STAGGER = Math.round(COL_GAP / 2)

function jitter(i, salt, range) {
  return ((i * salt + i * i * 7) % (range * 2 + 1)) - range
}

const POSITIONS = STAMPS.map((_, i) => {
  const col = i % COLS
  const row = Math.floor(i / COLS)
  return [
    col * COL_GAP + (row % 2 === 0 ? 0 : ROW_STAGGER) + jitter(i, 31, 12),
    row * ROW_GAP + jitter(i, 17, 9),
  ]
})

const W = (COLS - 1) * COL_GAP + ROW_STAGGER + ITEM_W + 80
const H = (Math.ceil(STAMPS.length / COLS) - 1) * ROW_GAP + ITEM_H + 80

// ─── Stamp card ───────────────────────────────────────────────────────────────
function StampCard({ id, x, y, onClick }) {
  const src = imgUrl(id, 500)
  const processed = useRemovedBg(src)

  return (
    <div
      onClick={() => processed && onClick(id)}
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
        style={{ display: 'block', width: 148, height: 148, objectFit: 'contain' }}
      />
    </div>
  )
}

// ─── Metadata fetch ───────────────────────────────────────────────────────────
function useStampMeta(id) {
  const [meta, setMeta] = useState(null)
  useEffect(() => {
    if (!id) return
    setMeta(null)
    fetch(
      `https://api.dimu.org/api/solr/select?q=identifier.owner:S-TEK` +
      `+AND+artifact.defaultMediaIdentifier:${id}&wt=json&rows=1&api.key=demo`
    )
      .then(r => r.json())
      .then(d => {
        const doc = d?.response?.docs?.[0]
        if (!doc) return
        setMeta({
          title:     doc['artifact.ingress.title'] || '',
          subjects: (doc['artifact.ingress.subjects'] || [])
                      .filter(s => !['filateli', 'frimärke'].includes(s.toLowerCase())),
          license:  (doc['artifact.ingress.license'] || []).join(', '),
          catalogId: doc['identifier.id'] || '',
          dimension: doc['artifact.defaultPictureDimension'] || '',
          updated:   doc['artifact.updatedDate']?.slice(0, 10) || '',
        })
      })
      .catch(() => {})
  }, [id])
  return meta
}

// ─── Detail overlay ───────────────────────────────────────────────────────────
function DetailView({ id, onClose }) {
  const src = imgUrl(id, 1000)
  const processed = useRemovedBg(src, 36)
  const meta = useStampMeta(id)

  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') onClose() }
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
        padding: 48, maxWidth: 820, width: '100%',
      }}>

        {/* stamp image */}
        <div style={{ flexShrink: 0 }}>
          <img src={processed || src} alt="" style={{
            display: 'block', width: 300, height: 300,
            objectFit: 'contain', objectPosition: 'top center',
            opacity: processed ? 1 : 0, transition: 'opacity 0.4s ease',
          }} />
        </div>

        {/* meta */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20, flex: 1 }}>
          {meta ? (
            <>
              <p style={{
                fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 300,
                color: 'var(--text-primary)', lineHeight: 1.6,
              }}>
                {meta.title}
              </p>

              {meta.subjects.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {meta.subjects.map(s => (
                    <span key={s} style={{
                      fontFamily: 'var(--font-mono)', fontSize: 8,
                      color: 'var(--text-muted)', letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      border: '1px solid var(--border)',
                      padding: '3px 7px',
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
                  ['Catalog ID', meta.catalogId],
                  ['Scan',       meta.dimension ? meta.dimension + ' px' : ''],
                  ['License',    meta.license],
                  ['Updated',    meta.updated],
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

              <a
                href={`https://digitaltmuseum.se/${meta.catalogId}`}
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
            </>
          ) : (
            <p style={{
              fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-muted)',
            }}>
              Loading…
            </p>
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
function TerminalStampDetail({ id, onClose }) {
  const src = imgUrl(id, 1000)
  const meta = useStampMeta(id)
  const F = '"IBM Plex Mono", monospace'

  useEffect(() => {
    const h = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  const rows = meta ? [
    ['COLLECTION', 'Gösta Bodmans Archive'],
    ['MUSEUM',     'Tekniska museet (S-TEK)'],
    ['CATALOG ID', meta.catalogId],
    ['SCAN',       meta.dimension ? meta.dimension + ' px' : ''],
    ['LICENSE',    meta.license],
    ['SUBJECTS',   meta.subjects.join(', ')],
    ['UPDATED',    meta.updated],
  ].filter(([, v]) => v) : []

  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: '#000', display: 'flex', flexDirection: 'column',
    }}>
      {/* Double header bar */}
      <div style={{ borderBottom: '1px solid #fff', flexShrink: 0 }}>
        <div style={{
          padding: '0 20px', height: 42,
          display: 'flex', alignItems: 'center',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}>
          <span style={{ fontFamily: F, fontSize: 9, letterSpacing: '0.12em', color: '#fff' }}>
            STAMPS · OBJECT REPORT
          </span>
          <span style={{ fontFamily: F, fontSize: 8, color: 'rgba(255,255,255,0.3)', marginLeft: 24, letterSpacing: '0.06em' }}>
            REF: {id}
          </span>
          <span style={{ marginLeft: 'auto', fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.1em' }}>
            ◼ RECORD ACTIVE · [ESC] CLOSE
          </span>
        </div>
        <div style={{ padding: '7px 20px', display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.22)', letterSpacing: '0.08em' }}>
            SRC: GÖSTA BODMANS ARCHIVE / TEKNISKA MUSEET S-TEK / STOCKHOLM, SE
          </span>
          <span style={{ fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.22)', letterSpacing: '0.08em' }}>
            TYPE: PHILATELIC · FILATELI
          </span>
        </div>
      </div>

      {/* Body */}
      <div onClick={e => e.stopPropagation()} style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Left: metadata column */}
        <div style={{
          width: 380, flexShrink: 0,
          borderRight: '1px solid rgba(255,255,255,0.1)',
          overflowY: 'auto', display: 'flex', flexDirection: 'column',
        }}>
          {meta ? (
            <>
              {meta.title && (
                <div style={{ padding: '20px 24px 18px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                  <p style={{ fontFamily: F, fontSize: 12, color: '#fff', lineHeight: 1.5, margin: 0 }}>
                    {meta.title}
                  </p>
                </div>
              )}
              {rows.map(([label, value]) => (
                <div key={label} style={{
                  display: 'flex',
                  borderBottom: '1px solid rgba(255,255,255,0.06)',
                  padding: '10px 24px',
                }}>
                  <span style={{
                    fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.3)',
                    letterSpacing: '0.1em', width: 100, flexShrink: 0, paddingTop: 2,
                  }}>{label}</span>
                  <span style={{
                    fontFamily: F, fontSize: 8.5, color: 'rgba(255,255,255,0.8)',
                    letterSpacing: '0.03em', lineHeight: 1.5,
                  }}>{value}</span>
                </div>
              ))}
              {meta.catalogId && (
                <div style={{ padding: '16px 24px', marginTop: 'auto', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                  <a
                    href={`https://digitaltmuseum.se/${meta.catalogId}`}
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
            </>
          ) : (
            <div style={{ padding: 24 }}>
              <span style={{ fontFamily: F, fontSize: 8, color: 'rgba(255,255,255,0.3)', letterSpacing: '0.1em' }}>
                RETRIEVING RECORD…
              </span>
            </div>
          )}
        </div>

        {/* Right: image panel */}
        <div style={{
          flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: '#000', position: 'relative',
        }}>
          <span style={{ position: 'absolute', top: 16, left: 16, fontFamily: F, fontSize: 10, color: 'rgba(255,255,255,0.1)', lineHeight: 1 }}>┌</span>
          <span style={{ position: 'absolute', top: 16, right: 16, fontFamily: F, fontSize: 10, color: 'rgba(255,255,255,0.1)', lineHeight: 1 }}>┐</span>
          <span style={{ position: 'absolute', bottom: 16, left: 16, fontFamily: F, fontSize: 10, color: 'rgba(255,255,255,0.1)', lineHeight: 1 }}>└</span>
          <span style={{ position: 'absolute', bottom: 16, right: 16, fontFamily: F, fontSize: 10, color: 'rgba(255,255,255,0.1)', lineHeight: 1 }}>┘</span>
          <img src={src} alt="" style={{
            maxWidth: 'calc(100% - 64px)', maxHeight: 'calc(100% - 64px)',
            objectFit: 'contain', display: 'block',
          }} />
        </div>
      </div>
    </div>
  )
}

// ─── Terminal gallery card ─────────────────────────────────────────────────────
function TerminalStampCard({ id, index, onSelect }) {
  const src = imgUrl(id, 300)
  const [loaded, setLoaded] = useState(false)
  const F = '"IBM Plex Mono", monospace'
  const col = (index % 6) + 1
  const row = String.fromCharCode(65 + Math.floor(index / 6) % 26)

  return (
    <div
      onClick={() => onSelect(id)}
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

      {/* Image area */}
      <div style={{
        aspectRatio: '1',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 10,
        background: loaded ? '#000' : 'rgba(255,255,255,0.015)',
        position: 'relative',
      }}>
        {!loaded && (
          <span style={{ position: 'absolute', fontFamily: F, fontSize: 6, color: 'rgba(255,255,255,0.15)', letterSpacing: '0.1em' }}>
            ···
          </span>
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
          {id}
        </span>
      </div>
    </div>
  )
}

// ─── Terminal gallery ─────────────────────────────────────────────────────────
function TerminalStamps() {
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
            ARCHIVE BROWSER · STAMPS · GALLERY VIEW
          </span>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 24 }}>
            <span style={{ fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em' }}>
              {STAMPS.length} REC
            </span>
            <span style={{ fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em' }}>
              ◼ INDEXED
            </span>
          </div>
        </div>
        <div style={{ padding: '7px 20px', display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.08em' }}>
            SRC: GÖSTA BODMANS ARCHIVE · TEKNISKA MUSEET S-TEK · STOCKHOLM, SE
          </span>
          <span style={{ fontFamily: F, fontSize: 7.5, color: 'rgba(255,255,255,0.25)', letterSpacing: '0.08em' }}>
            LIC: CC-BY · CC-PDM
          </span>
        </div>
      </div>

      {/* Gallery grid — scrollable */}
      <div style={{ overflowY: 'auto', flex: 1 }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(6, 1fr)',
          gap: '1px',
          background: 'rgba(255,255,255,0.07)',
          padding: '1px',
        }}>
          {STAMPS.map((id, i) => (
            <TerminalStampCard key={id} id={id} index={i} onSelect={setSelected} />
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
          {STAMPS.length}/{STAMPS.length} RECORDS DISPLAYED
        </span>
      </div>

      {selected && <TerminalStampDetail id={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}

// ─── Stamps page ──────────────────────────────────────────────────────────────
export default function Stamps() {
  const { isTerminal } = useTerminal()
  if (isTerminal) return <TerminalStamps />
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
        {STAMPS.map((id, i) => (
          <StampCard key={i} id={id} x={POSITIONS[i][0]} y={POSITIONS[i][1]} onClick={setSelected} />
        ))}
      </div>

      {selected && <DetailView id={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
