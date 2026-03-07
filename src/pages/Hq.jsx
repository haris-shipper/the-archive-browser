import { useState, useEffect, useRef } from 'react'
import Nav from '../components/Nav.jsx'
import { useTerminal } from '../context/TerminalContext.jsx'
import { useMobile } from '../hooks/useMobile.js'
import MobileSwipeView from '../components/MobileSwipeView.jsx'

// ── Fan definition for 8 cards (index 0 = back, 7 = front) ───────────────────
const FAN = [
  { rot: -13, tx: -20, ty: 10 },
  { rot:  -9, tx: -13, ty:  7 },
  { rot:  -6, tx:  -8, ty:  4 },
  { rot:  -3, tx:  -3, ty:  2 },
  { rot:   0, tx:   2, ty:  0 },
  { rot:   3, tx:   7, ty:  2 },
  { rot:   6, tx:  12, ty:  4 },
  { rot:   9, tx:  17, ty:  7 },
]

const CARD_W = 200
const CARD_H = 136

// ── Canvas layout ─────────────────────────────────────────────────────────────
const COLS    = 4
const COL_GAP = 380
const ROW_GAP = 320

function jitter(i, salt, range) {
  return ((i * salt + i * i * 7) % (range * 2 + 1)) - range
}

function computeStackPositions(n) {
  return Array.from({ length: n }, (_, i) => {
    const col = i % COLS
    const row = Math.floor(i / COLS)
    return [
      col * COL_GAP + (row % 2 === 0 ? 0 : COL_GAP / 2) + jitter(i, 31, 18),
      row * ROW_GAP + jitter(i, 17, 14),
    ]
  })
}

// ── Collect all images from a company, sorted chronologically ─────────────────
// Entries oldest-first, images within each entry oldest-first by date field.
// Stack renders index 0 at back → index 7 at front, so oldest end up deepest.
function extractYear(d) {
  const m = (d || '').match(/\d{4}/)
  return m ? parseInt(m[0]) : 9999
}

function allImages(company) {
  return company.entries
    .slice()
    .sort((a, b) => a.year_start - b.year_start)
    .flatMap(entry => {
      const sorted = [...(entry.images || [])].sort((a, b) => extractYear(a.date) - extractYear(b.date))
      return sorted.map(img => ({ ...img, _entry: entry }))
    })
}

function entryFor(company, entryId) {
  return company.entries.find(e => e.id === entryId) || null
}

function sourceLabel(source) {
  return { loc: 'Library of Congress', wikimedia: 'Wikimedia Commons', dpla: 'DPLA' }[source] || source
}

function sourceLink(img) {
  if (img.source === 'loc')      return img.loc_url
  if (img.source === 'wikimedia') return img.commons_url
  if (img.source === 'dpla')     return img.dpla_url
  return ''
}

// ── Carousel — floating layout, timeline at bottom ────────────────────────────
const MONO  = 'var(--font-mono)'
const SERIF = 'Cheltenham, "ITC Cheltenham", Georgia, serif'

function NavArrow({ dir, onClick, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        position: 'absolute',
        [dir === 'left' ? 'left' : 'right']: 0,
        top: 0, bottom: 0, width: 72, zIndex: 10,
        display: 'flex', alignItems: 'center',
        justifyContent: dir === 'left' ? 'flex-start' : 'flex-end',
        paddingLeft: dir === 'left' ? 20 : 0,
        paddingRight: dir === 'right' ? 20 : 0,
        background: `linear-gradient(to ${dir === 'left' ? 'right' : 'left'}, rgba(8,8,7,0.4), transparent)`,
        border: 'none', cursor: disabled ? 'default' : 'pointer',
        opacity: disabled ? 0 : 1,
        transition: 'opacity 0.25s',
        pointerEvents: disabled ? 'none' : 'auto',
      }}
    >
      <span style={{
        fontFamily: MONO, fontSize: 18,
        color: 'var(--text-dim)',
        lineHeight: 1,
      }}>
        {dir === 'left' ? '←' : '→'}
      </span>
    </button>
  )
}

function HqCarousel({ company, onClose }) {
  const entries   = [...company.entries].sort((a, b) => a.year_start - b.year_start)
  const [entryIdx, setEntryIdx] = useState(0)
  const [imgIdx,   setImgIdx]   = useState(0)
  const [visible,  setVisible]  = useState(true)

  const entry    = entries[entryIdx]
  const images   = [...(entry.images || [])].sort((a, b) => extractYear(a.date) - extractYear(b.date))
  const img      = images[imgIdx] || null

  const lastEntry = entries[entries.length - 1]
  const minYear   = entries[0].year_start
  const maxYear   = lastEntry.year_end ?? lastEntry.year_start
  const totalSpan = Math.max(maxYear - minYear, 1)   // line spans first HQ → last known HQ
  const NOW       = new Date().getFullYear()
  const duration  = (entry.year_end ?? NOW) - entry.year_start

  function goEntry(dir) {
    const next = entryIdx + dir
    if (next < 0 || next >= entries.length) return
    setVisible(false)
    setTimeout(() => { setEntryIdx(next); setImgIdx(0); setVisible(true) }, 200)
  }

  function goImg(dir) {
    const next = imgIdx + dir
    if (next >= 0 && next < images.length) setImgIdx(next)
  }

  useEffect(() => {
    const h = e => {
      if (e.key === 'Escape')                    onClose()
      if (e.key === 'ArrowLeft'  && !e.shiftKey) goImg(-1)
      if (e.key === 'ArrowRight' && !e.shiftKey) goImg(1)
      if (e.key === 'ArrowLeft'  && e.shiftKey)  goEntry(-1)
      if (e.key === 'ArrowRight' && e.shiftKey)  goEntry(1)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  return (
    // z-index 150 keeps the site nav (z-index 200) always visible on top
    <div style={{
      position: 'fixed', inset: 0, zIndex: 150,
      background: 'rgba(8,8,7,0.98)',
      backdropFilter: 'blur(32px)', WebkitBackdropFilter: 'blur(32px)',
      display: 'flex', flexDirection: 'column',
    }}>

      {/* ── Nav spacer — nav sits at z-index 200 above us ────────────────── */}
      <div style={{ flexShrink: 0, height: 58 }} />

      {/* ── Info strip — all plant info across the top ───────────────────── */}
      <div style={{
        flexShrink: 0,
        padding: '14px 80px 16px',
        borderBottom: '1px solid var(--border)',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.2s ease',
      }}>
        {/* Row 1: meta + entry nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 10 }}>
          <span style={{ fontFamily: MONO, fontSize: 7.5, color: 'var(--text-dim)', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
            {company.company}
          </span>
          <span style={{ color: 'var(--border)', fontFamily: MONO, fontSize: 7 }}>·</span>

          {/* Entry prev / counter / next — lives here, not in the image zone */}
          <button onClick={() => goEntry(-1)} disabled={entryIdx === 0} style={{
            fontFamily: MONO, fontSize: 11, color: entryIdx === 0 ? 'var(--border)' : 'var(--text-dim)',
            background: 'none', border: 'none', cursor: entryIdx === 0 ? 'default' : 'pointer',
            padding: '0 2px', lineHeight: 1,
          }}>←</button>
          <span style={{ fontFamily: MONO, fontSize: 7.5, color: 'var(--text-dim)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            HQ {String(entryIdx + 1).padStart(2, '0')} / {String(entries.length).padStart(2, '0')}
          </span>
          <button onClick={() => goEntry(1)} disabled={entryIdx === entries.length - 1} style={{
            fontFamily: MONO, fontSize: 11, color: entryIdx === entries.length - 1 ? 'var(--border)' : 'var(--text-dim)',
            background: 'none', border: 'none', cursor: entryIdx === entries.length - 1 ? 'default' : 'pointer',
            padding: '0 2px', lineHeight: 1,
          }}>→</button>

          <span style={{ color: 'var(--border)', fontFamily: MONO, fontSize: 7 }}>·</span>
          <span style={{ fontFamily: MONO, fontSize: 7.5, color: 'var(--text-dim)', letterSpacing: '0.08em' }}>
            {entry.year_start} — {entry.year_end ?? 'Present'}
          </span>
          <span style={{ color: 'var(--border)', fontFamily: MONO, fontSize: 7 }}>·</span>
          <span style={{ fontFamily: MONO, fontSize: 7.5, color: 'var(--text-dim)', letterSpacing: '0.08em' }}>
            {duration} yr{duration !== 1 ? 's' : ''}
          </span>

          <button onClick={onClose} style={{
            marginLeft: 'auto', fontFamily: MONO, fontSize: 7.5,
            letterSpacing: '0.1em', textTransform: 'uppercase',
            color: 'var(--text-dim)', background: 'none',
            border: '1px solid var(--border)', padding: '3px 10px', cursor: 'pointer',
          }}>
            [ESC]
          </button>
        </div>

        {/* Row 2: building name + address */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 20 }}>
          <h2 style={{
            fontFamily: SERIF, fontSize: 30, fontWeight: 400,
            color: 'var(--text-primary)', letterSpacing: '-0.02em',
            lineHeight: 1, margin: 0, flexShrink: 0,
          }}>
            {entry.label}
          </h2>
          {entry.address && (
            <span style={{
              fontFamily: MONO, fontSize: 8, color: 'var(--text-dim)',
              letterSpacing: '0.04em',
            }}>
              {entry.address}
            </span>
          )}
        </div>
      </div>

      {/* ── Large image ──────────────────────────────────────────────────── */}
      <div style={{
        flex: 1, position: 'relative', minHeight: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.2s ease',
      }}>

        {img ? (
          <div style={{ position: 'relative', maxHeight: '100%', maxWidth: 'calc(100% - 160px)', display: 'flex' }}>
            <img
              key={img.image_url}
              src={img.thumb_url || img.image_url}
              alt={img.title}
              draggable={false}
              style={{
                maxHeight: 'calc(100vh - 300px)', maxWidth: '100%',
                objectFit: 'contain', display: 'block',
                filter: 'drop-shadow(0 20px 64px rgba(0,0,0,0.85))',
                userSelect: 'none',
              }}
            />

            {/* Image counter — top-right corner */}
            {images.length > 1 && (
              <span style={{
                position: 'absolute', top: 10, right: 10,
                fontFamily: MONO, fontSize: 7, letterSpacing: '0.1em',
                color: 'rgba(255,255,255,0.4)',
              }}>
                {imgIdx + 1} / {images.length}
              </span>
            )}

            {/* Image prev/next ghost overlays */}
            {images.length > 1 && imgIdx > 0 && (
              <button onClick={() => goImg(-1)} style={{
                position: 'absolute', left: 0, top: 0, bottom: 0, width: '28%',
                background: 'linear-gradient(to right, rgba(8,8,7,0.4), transparent)',
                border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', paddingLeft: 14,
              }}>
                <span style={{ fontFamily: MONO, fontSize: 16, color: 'rgba(255,255,255,0.5)' }}>‹</span>
              </button>
            )}
            {images.length > 1 && imgIdx < images.length - 1 && (
              <button onClick={() => goImg(1)} style={{
                position: 'absolute', right: 0, top: 0, bottom: 0, width: '28%',
                background: 'linear-gradient(to left, rgba(8,8,7,0.4), transparent)',
                border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 14,
              }}>
                <span style={{ fontFamily: MONO, fontSize: 16, color: 'rgba(255,255,255,0.5)' }}>›</span>
              </button>
            )}
          </div>
        ) : (
          <div style={{
            width: 320, height: 200,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)',
          }}>
            <span style={{ fontFamily: MONO, fontSize: 8, color: 'var(--text-dim)', letterSpacing: '0.1em' }}>
              NO PHOTOGRAPH ON RECORD
            </span>
          </div>
        )}
      </div>

      {/* ── Credit strip ─────────────────────────────────────────────────── */}
      <div style={{
        flexShrink: 0, height: 30,
        display: 'flex', alignItems: 'center', padding: '0 80px', gap: 10,
      }}>
        {img && (
          <span style={{ fontFamily: MONO, fontSize: 6.5, color: 'var(--text-dim)', letterSpacing: '0.06em' }}>
            {img.date ? `c. ${img.date.slice(0, 4)} · ` : ''}
            {sourceLabel(img.source)}
            {img.license ? ` · ${img.license}` : ''}
          </span>
        )}
        {img && sourceLink(img) && (
          <a
            href={sourceLink(img)} target="_blank" rel="noreferrer"
            style={{
              marginLeft: 'auto', fontFamily: MONO, fontSize: 6.5,
              color: 'var(--text-dim)', letterSpacing: '0.08em',
              textDecoration: 'none', borderBottom: '1px solid var(--border)', paddingBottom: 1,
            }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--text-muted)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-dim)'}
          >
            Source →
          </a>
        )}
      </div>

      {/* ── Timeline — equal-width segment buttons, one per HQ ─────────── */}
      <div style={{ flexShrink: 0, padding: '0 80px 24px', display: 'flex', gap: 2 }}>
        {entries.map((e, i) => {
          const isActive = i === entryIdx
          return (
            <button
              key={e.id}
              onClick={() => { setVisible(false); setTimeout(() => { setEntryIdx(i); setImgIdx(0); setVisible(true) }, 200) }}
              style={{
                flex: 1, padding: '10px 10px 8px',
                background: 'none', border: 'none', cursor: 'pointer',
                borderTop: `2px solid ${isActive ? 'var(--text-primary)' : 'var(--border)'}`,
                textAlign: 'left',
                transition: 'border-color 0.25s ease',
              }}
            >
              <span style={{
                display: 'block',
                fontFamily: MONO, fontSize: 7.5,
                color: isActive ? 'var(--text-muted)' : 'var(--text-dim)',
                letterSpacing: '0.06em',
                transition: 'color 0.25s ease',
              }}>
                {e.year_start}{e.year_end ? `–${e.year_end}` : '–'}
              </span>
              <span style={{
                display: 'block', marginTop: 4,
                fontFamily: MONO, fontSize: 8,
                color: isActive ? 'var(--text-primary)' : 'var(--text-dim)',
                letterSpacing: '0.03em',
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                transition: 'color 0.25s ease',
              }}>
                {e.label}
              </span>
            </button>
          )
        })}
      </div>

    </div>
  )
}

// ── Company stack card ────────────────────────────────────────────────────────
function CompanyStack({ company, x, y, onClick }) {
  const images  = allImages(company)
  const cards   = images.slice(0, 8)
  const [hovered, setHovered] = useState(false)
  const [loaded,  setLoaded]  = useState({})

  const isEmpty = cards.length === 0

  return (
    <div
      style={{
        position: 'absolute',
        left: x, top: y,
        width: CARD_W, height: CARD_H,
        cursor: isEmpty ? 'default' : 'pointer',
      }}
      onClick={() => !isEmpty && onClick(company)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Fanned cards */}
      {isEmpty ? (
        // Placeholder fan when no images yet
        FAN.map((f, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: '50%', top: '50%',
              width: CARD_W, height: CARD_H,
              transform: `translate(-50%,-50%) translate(${f.tx}px,${f.ty}px) rotate(${f.rot}deg)`,
              zIndex: i,
              background: `rgba(60,58,54,${0.3 + i * 0.05})`,
              border: '1px solid var(--border)',
            }}
          />
        ))
      ) : (
        FAN.slice(0, Math.max(cards.length, 1)).map((f, i) => {
          const card = cards[Math.min(i, cards.length - 1)]
          const isTop = i === Math.min(FAN.length, cards.length) - 1
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: '50%', top: '50%',
                width: CARD_W, height: CARD_H,
                transform: `translate(-50%,-50%) translate(${f.tx}px,${f.ty}px) rotate(${f.rot + (hovered && isTop ? -1 : 0)}deg) translateY(${hovered && isTop ? -6 : 0}px)`,
                zIndex: i,
                transition: isTop ? 'transform 0.2s ease' : 'none',
                overflow: 'hidden',
                background: '#1e1c19',
                border: '1px solid var(--border)',
              }}
            >
              <img
                src={card.thumb_url || card.image_url}
                alt=""
                draggable={false}
                onLoad={() => setLoaded(l => ({ ...l, [i]: true }))}
                style={{
                  width: '100%', height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                  opacity: loaded[i] ? 1 : 0,
                  transition: 'opacity 0.4s ease',
                  userSelect: 'none',
                }}
              />
            </div>
          )
        })
      )}

      {/* Label — sits below the fan, z-index above all cards (max card z-index = 7) */}
      <div style={{
        position: 'absolute',
        top: CARD_H + 56,   // clear below the fan's visual bottom (~CARD_H + fan offsets)
        left: '50%', transform: 'translateX(-50%)',
        textAlign: 'center', whiteSpace: 'nowrap',
        pointerEvents: 'none',
        zIndex: 20,
      }}>
        <p style={{
          fontFamily: 'Cheltenham, "ITC Cheltenham", Georgia, serif',
          fontSize: 15, fontWeight: 400,
          color: 'var(--text-primary)',
          letterSpacing: '-0.01em',
        }}>
          {company.company}
        </p>
        {company.founded && (
          <p style={{
            fontFamily: 'var(--font-mono)', fontSize: 9,
            color: 'var(--text-muted)', letterSpacing: '0.1em',
            textTransform: 'uppercase', marginTop: 6,
          }}>
            Est. {company.founded}
          </p>
        )}
      </div>
    </div>
  )
}

// ─── Terminal palette ─────────────────────────────────────────────────────────
const TQ = {
  bg: '#000', bright: '#a0e060', mid: '#507830', dim: '#2a4018',
  border: '#192e10', hover: 'rgba(100,200,50,0.07)', F: '"IBM Plex Mono", monospace',
}

// ── Terminal view (company list + carousel) ────────────────────────────────────
function TerminalHq({ companies }) {
  const [selected, setSelected] = useState(null)
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)

  const filtered = query.trim()
    ? companies.filter(co => co.company.toLowerCase().includes(query.toLowerCase()))
    : companies

  useEffect(() => {
    const h = e => { if (e.key === 'Escape' && !selected) { setQuery(''); inputRef.current?.focus() } }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [selected])

  return (
    <div style={{ position: 'fixed', inset: 0, background: TQ.bg, color: TQ.bright, display: 'flex', flexDirection: 'column' }}>
      <Nav />
      <div style={{ marginTop: 40, borderBottom: `2px solid ${TQ.bright}`, flexShrink: 0 }}>
        <div style={{ padding: '8px 20px', borderBottom: `1px solid ${TQ.border}`, display: 'flex', alignItems: 'center' }}>
          <span style={{ fontFamily: TQ.F, fontSize: 9, color: TQ.bright, letterSpacing: '0.12em' }}>HEADQUARTERS · COMPANY INDEX</span>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 20, alignItems: 'center' }}>
            <span style={{ fontFamily: TQ.F, fontSize: 7.5, color: companies.length ? TQ.mid : TQ.dim, letterSpacing: '0.1em' }}>
              {companies.length ? `◼ ${companies.length} COMPANIES` : '◌ LOADING...'}
            </span>
            {query && <span style={{ fontFamily: TQ.F, fontSize: 7.5, color: TQ.bright, letterSpacing: '0.1em' }}>{filtered.length} MATCH</span>}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', padding: '0 20px', borderBottom: `1px solid ${TQ.border}`, height: 34 }}>
          <span style={{ fontFamily: TQ.F, fontSize: 10, color: TQ.mid, marginRight: 10, lineHeight: 1 }}>›</span>
          <input ref={inputRef} type="text" placeholder="FILTER BY COMPANY NAME..." value={query} onChange={e => setQuery(e.target.value)}
            style={{ flex: 1, background: 'none', border: 'none', outline: 'none', fontFamily: TQ.F, fontSize: 8.5, color: TQ.bright, letterSpacing: '0.08em', caretColor: TQ.bright }} />
          {query && <button onClick={() => setQuery('')} style={{ fontFamily: TQ.F, fontSize: 7.5, color: TQ.dim, background: 'none', border: 'none', cursor: 'pointer', letterSpacing: '0.1em' }}>[CLR]</button>}
        </div>
      </div>

      <div style={{ overflowY: 'auto', flex: 1 }}>
        {/* Column headers */}
        <div style={{ display: 'flex', gap: 24, padding: '6px 20px', borderBottom: `1px solid ${TQ.border}`, background: TQ.hover }}>
          <span style={{ fontFamily: TQ.F, fontSize: 6.5, color: TQ.dim, width: 30, letterSpacing: '0.1em' }}>#</span>
          <span style={{ fontFamily: TQ.F, fontSize: 6.5, color: TQ.dim, flex: 1, letterSpacing: '0.1em' }}>COMPANY</span>
          <span style={{ fontFamily: TQ.F, fontSize: 6.5, color: TQ.dim, width: 60, letterSpacing: '0.1em' }}>FOUNDED</span>
          <span style={{ fontFamily: TQ.F, fontSize: 6.5, color: TQ.dim, width: 80, letterSpacing: '0.1em' }}>LOCATIONS</span>
          <span style={{ fontFamily: TQ.F, fontSize: 6.5, color: TQ.dim, width: 70, letterSpacing: '0.1em' }}>IMAGES</span>
          <span style={{ fontFamily: TQ.F, fontSize: 6.5, color: TQ.dim, width: 80, letterSpacing: '0.1em' }}>OPEN</span>
        </div>
        {filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', fontFamily: TQ.F, fontSize: 8.5, color: TQ.dim, letterSpacing: '0.1em' }}>NO COMPANIES MATCH "{query}"</div>
        ) : filtered.map((co, i) => {
          const imgCount = allImages(co).length
          return (
            <div key={co.slug} onClick={() => setSelected(co)}
              style={{ borderBottom: `1px solid ${TQ.border}`, padding: '14px 20px', cursor: 'pointer', display: 'flex', gap: 24, alignItems: 'center', transition: 'background 0.1s' }}
              onMouseEnter={e => { e.currentTarget.style.background = TQ.hover }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}
            >
              <span style={{ fontFamily: TQ.F, fontSize: 8, color: TQ.dim, width: 30 }}>{String(i + 1).padStart(2, '0')}</span>
              <span style={{ fontFamily: TQ.F, fontSize: 13, color: TQ.bright, flex: 1, letterSpacing: '-0.01em' }}>{co.company}</span>
              <span style={{ fontFamily: TQ.F, fontSize: 8, color: TQ.mid, width: 60 }}>{co.founded || '—'}</span>
              <span style={{ fontFamily: TQ.F, fontSize: 8, color: TQ.mid, width: 80 }}>{co.entries.length} HQ{co.entries.length !== 1 ? 's' : ''}</span>
              <span style={{ fontFamily: TQ.F, fontSize: 8, color: TQ.mid, width: 70 }}>{imgCount} photos</span>
              <span style={{ fontFamily: TQ.F, fontSize: 7.5, color: TQ.dim, width: 80, letterSpacing: '0.08em' }}>→ TIMELINE</span>
            </div>
          )
        })}
      </div>

      <div style={{ borderTop: `1px solid ${TQ.border}`, padding: '5px 20px', display: 'flex', gap: 20, flexShrink: 0, alignItems: 'center' }}>
        <span style={{ fontFamily: TQ.F, fontSize: 7, color: TQ.dim, letterSpacing: '0.1em' }}>[SCROLL] BROWSE</span>
        <span style={{ fontFamily: TQ.F, fontSize: 7, color: TQ.border }}>│</span>
        <span style={{ fontFamily: TQ.F, fontSize: 7, color: TQ.dim, letterSpacing: '0.1em' }}>[CLICK] OPEN TIMELINE</span>
        <span style={{ fontFamily: TQ.F, fontSize: 7, color: TQ.border }}>│</span>
        <span style={{ fontFamily: TQ.F, fontSize: 7, color: TQ.dim, letterSpacing: '0.1em' }}>[T] VISUAL MODE</span>
        <span style={{ marginLeft: 'auto', fontFamily: TQ.F, fontSize: 7, color: TQ.mid, letterSpacing: '0.08em' }}>
          {filtered.length} / {companies.length} COMPANIES
        </span>
      </div>

      {selected && <HqCarousel company={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}

// ── Mobile adapter ────────────────────────────────────────────────────────────
function MobileHq({ companies }) {
  const items = companies.flatMap(co =>
    allImages(co).map(img => ({
      id:       `${co.slug}-${img.url || img.image_url}`,
      imageUrl: img.image_url || img.url || '',
      title:    img._entry.label || '',
      subtitle: `${co.company} · ${img._entry.year_start}${img._entry.year_end ? `–${img._entry.year_end}` : '–present'}`,
      meta: [
        { label: 'Company',  value: co.company },
        { label: 'Location', value: img._entry.address || '' },
        { label: 'Period',   value: `${img._entry.year_start}–${img._entry.year_end ?? 'Present'}` },
        { label: 'Date',     value: img.date || '' },
        { label: 'Caption',  value: img.caption || '' },
        { label: 'Source',   value: sourceLabel(img.source) },
      ].filter(r => r.value),
      externalUrl: sourceLink(img) || null,
    }))
  )
  return <MobileSwipeView items={items} loading={companies.length === 0} category="hq" />
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function Hq() {
  const { isTerminal } = useTerminal()
  const isMobile = useMobile()
  const [companies, setCompanies] = useState([])
  const [selected,  setSelected]  = useState(null)

  const pos     = useRef({ x: 0, y: 0 })
  const vel     = useRef({ x: 0, y: 0 })
  const zoomRef = useRef(1)
  const rafRef  = useRef(null)
  const gridRef = useRef(null)

  // Load company data from public/data/companies/
  useEffect(() => {
    fetch('/data/companies/index.json')
      .then(r => r.json())
      .then(slugs =>
        Promise.all(
          slugs.map(slug =>
            fetch(`/data/companies/${slug}.json`).then(r => r.json()).catch(() => null)
          )
        )
      )
      .then(all => setCompanies(all.filter(Boolean)))
      .catch(() => setCompanies([]))
  }, [])

  const positions = computeStackPositions(companies.length)
  const canvasW   = Math.max(COLS * COL_GAP + 200, 1400)
  const canvasH   = Math.max(Math.ceil(companies.length / COLS) * ROW_GAP + 300, 800)

  // Wheel → pan; ⌘+wheel → zoom
  useEffect(() => {
    const onWheel = e => {
      if (isTerminal) return
      e.preventDefault()
      if (e.metaKey || e.ctrlKey) {
        const f = e.deltaY > 0 ? 0.95 : 1 / 0.95
        zoomRef.current = Math.min(3, Math.max(0.15, zoomRef.current * f))
      } else {
        vel.current.x -= e.deltaX * 0.38
        vel.current.y -= e.deltaY * 0.38
      }
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    return () => window.removeEventListener('wheel', onWheel)
  }, [isTerminal])

  // RAF momentum + soft-bounce
  useEffect(() => {
    const maxX = canvasW / 2 + 80
    const maxY = canvasH / 2 + 80
    const tick = () => {
      vel.current.x *= 0.88
      vel.current.y *= 0.88
      pos.current.x += vel.current.x
      pos.current.y += vel.current.y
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
  }, [canvasW, canvasH])

  if (isMobile)    return <MobileHq companies={companies} />
  if (isTerminal) return <TerminalHq companies={companies} />

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <Nav />

      {companies.length === 0 && (
        <p style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%,-50%)',
          fontFamily: 'var(--font-mono)', fontSize: 9,
          color: 'var(--text-dim)', letterSpacing: '0.1em',
          textTransform: 'uppercase', textAlign: 'center', lineHeight: 2,
          pointerEvents: 'none',
        }}>
          No data yet<br />
          Run: node scripts/fetch-hq.mjs
        </p>
      )}

      {/* Canvas */}
      <div ref={gridRef} style={{
        position: 'absolute', top: '50%', left: '50%',
        transform: 'translate(-50%,-50%)',
        width: canvasW, height: canvasH,
        willChange: 'transform',
        marginTop: 30,
      }}>
        {companies.map((co, i) => (
          <CompanyStack
            key={co.slug}
            company={co}
            x={positions[i]?.[0] ?? 0}
            y={positions[i]?.[1] ?? 0}
            onClick={setSelected}
          />
        ))}
      </div>

      {/* Hint */}
      <p style={{
        position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
        fontFamily: 'var(--font-mono)', fontSize: 9,
        color: 'var(--text-dim)', letterSpacing: '0.1em', textTransform: 'uppercase',
        pointerEvents: 'none', zIndex: 100,
        opacity: companies.length > 0 ? 1 : 0,
      }}>
        Click a stack to open timeline · Scroll to pan · ⌘+scroll to zoom
      </p>

      {selected && <HqCarousel company={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
