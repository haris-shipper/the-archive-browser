import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'

const MONO  = '"IBM Plex Mono", monospace'
const SERIF = 'Cheltenham, "ITC Cheltenham", "Playfair Display", Georgia, serif'

const ALL_CATS = [
  { key: 'stamps',      label: 'Stamps',      to: '/stamps' },
  { key: 'posters',     label: 'Posters',     to: '/posters' },
  { key: 'nypl',        label: 'Book Jackets', to: '/nypl' },
  { key: 'hq',          label: 'HQ',          to: '/hq' },
  { key: 'storefronts', label: 'Storefronts', to: '/storefronts' },
  { key: 'industrial',  label: 'Industrial',  to: '/industrial' },
]

// item shape: { id, imageUrl, title, subtitle, meta: [{label, value}], externalUrl }
export default function MobileSwipeView({ items, loading, category }) {
  const scrollRef   = useRef(null)
  const tabsRef     = useRef(null)
  const [idx, setIdx]       = useState(0)
  const [detailItem, setDetailItem] = useState(null)

  // Track current item index from scroll position
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const onScroll = () => {
      const h   = el.clientHeight
      const raw = Math.round(el.scrollTop / h)
      setIdx(Math.max(0, Math.min(raw, items.length - 1)))
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [items.length])

  // Scroll active category tab into view
  useEffect(() => {
    const el = tabsRef.current
    if (!el) return
    const active = el.querySelector('[data-active="true"]')
    if (active) active.scrollIntoView({ inline: 'center', behavior: 'smooth' })
  }, [category])

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#0b0b0a' }}>

      {/* ── Category bar ──────────────────────────────────────────────── */}
      <div ref={tabsRef} style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        height: 50, display: 'flex', alignItems: 'center',
        background: 'rgba(11,11,10,0.94)',
        backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(255,255,255,0.04)',
        overflowX: 'auto', scrollbarWidth: 'none', msOverflowStyle: 'none',
        paddingLeft: 4, gap: 0,
      }}>
        {/* Back to home */}
        <Link to="/" style={{
          display: 'flex', alignItems: 'center',
          padding: '0 14px', flexShrink: 0, textDecoration: 'none',
          height: '100%',
        }}>
          <span style={{ fontFamily: MONO, fontSize: 18, color: '#3a3830', lineHeight: 1 }}>←</span>
        </Link>

        <div style={{ width: 1, height: 18, background: '#1e1c18', flexShrink: 0 }} />

        {ALL_CATS.map(cat => (
          <Link
            key={cat.key}
            to={cat.to}
            data-active={cat.key === category ? 'true' : 'false'}
            style={{
              fontFamily: MONO, fontSize: 9, letterSpacing: '0.1em',
              textTransform: 'uppercase', textDecoration: 'none',
              color: cat.key === category ? '#e0ded8' : '#2e2c28',
              background: cat.key === category ? 'rgba(255,255,255,0.06)' : 'transparent',
              padding: '0 13px', height: '100%',
              display: 'flex', alignItems: 'center',
              flexShrink: 0, whiteSpace: 'nowrap',
              transition: 'color 0.15s, background 0.15s',
            }}
          >
            {cat.label}
          </Link>
        ))}
      </div>

      {/* ── Scroll container (scroll-snap) ────────────────────────────── */}
      <div ref={scrollRef} style={{
        position: 'fixed', top: 50, left: 0, right: 0, bottom: 0,
        overflowY: 'scroll',
        scrollSnapType: 'y mandatory',
        WebkitOverflowScrolling: 'touch',
        scrollbarWidth: 'none', msOverflowStyle: 'none',
      }}>

        {loading && items.length === 0 ? (
          <div style={{
            height: 'calc(100dvh - 50px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{ fontFamily: MONO, fontSize: 9, color: '#2a2820', letterSpacing: '0.3em' }}>
              LOADING ARCHIVE...
            </span>
          </div>
        ) : (
          items.map(item => (
            <SwipeCard
              key={item.id}
              item={item}
              onDetail={() => setDetailItem(item)}
            />
          ))
        )}

        {loading && items.length > 0 && (
          <div style={{
            height: 'calc(100dvh - 50px)',
            scrollSnapAlign: 'start',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{ fontFamily: MONO, fontSize: 9, color: '#2a2820', letterSpacing: '0.3em' }}>···</span>
          </div>
        )}
      </div>

      {/* ── Counter ───────────────────────────────────────────────────── */}
      {items.length > 0 && (
        <div style={{
          position: 'fixed', bottom: 18, right: 18, zIndex: 50,
          fontFamily: MONO, fontSize: 9, letterSpacing: '0.08em',
          color: 'rgba(255,255,255,0.16)', pointerEvents: 'none',
        }}>
          {idx + 1} / {items.length}
        </div>
      )}

      {/* ── Detail sheet ──────────────────────────────────────────────── */}
      {detailItem && (
        <DetailSheet item={detailItem} onClose={() => setDetailItem(null)} />
      )}
    </div>
  )
}

// ─── Single swipe card ────────────────────────────────────────────────────────
function SwipeCard({ item, onDetail }) {
  const [loaded, setLoaded] = useState(false)
  const [error,  setError]  = useState(false)
  const hasMeta = (item.meta?.length > 0) || item.externalUrl

  return (
    <div style={{
      height: 'calc(100dvh - 50px)',
      scrollSnapAlign: 'start',
      scrollSnapStop: 'always',
      position: 'relative',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#0b0b0a', overflow: 'hidden',
    }}>

      {!error && (
        <img
          src={item.imageUrl}
          alt=""
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
          style={{
            maxWidth: '92vw',
            maxHeight: 'calc(100dvh - 180px)',
            objectFit: 'contain',
            display: 'block',
            opacity: loaded ? 1 : 0,
            transition: 'opacity 0.5s ease',
          }}
        />
      )}

      {!loaded && !error && (
        <span style={{
          position: 'absolute',
          fontFamily: MONO, fontSize: 9, color: '#1e1c18', letterSpacing: '0.4em',
        }}>
          ···
        </span>
      )}

      {/* Bottom overlay */}
      <div
        onClick={hasMeta ? onDetail : undefined}
        style={{
          position: 'absolute',
          bottom: 0, left: 0, right: 0,
          padding: '80px 22px 38px',
          background: 'linear-gradient(to top, rgba(11,11,10,1) 0%, rgba(11,11,10,0.8) 55%, transparent 100%)',
          cursor: hasMeta ? 'pointer' : 'default',
          userSelect: 'none',
        }}
      >
        {item.title && (
          <p style={{
            fontFamily: SERIF, fontSize: 17, color: '#d8d6d0',
            margin: '0 0 6px', lineHeight: 1.35, letterSpacing: '-0.01em',
          }}>
            {item.title}
          </p>
        )}
        {item.subtitle && (
          <p style={{
            fontFamily: MONO, fontSize: 8, color: '#3a3830',
            letterSpacing: '0.1em', textTransform: 'uppercase',
            margin: hasMeta ? '0 0 12px' : 0,
          }}>
            {item.subtitle}
          </p>
        )}
        {hasMeta && (
          <p style={{
            fontFamily: MONO, fontSize: 8, color: '#252320',
            letterSpacing: '0.16em', margin: 0,
          }}>
            TAP FOR INFO ↑
          </p>
        )}
      </div>
    </div>
  )
}

// ─── Detail bottom sheet ──────────────────────────────────────────────────────
function DetailSheet({ item, onClose }) {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true))
    return () => cancelAnimationFrame(id)
  }, [])

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        background: shown ? 'rgba(11,11,10,0.55)' : 'rgba(11,11,10,0)',
        transition: 'background 0.25s ease',
        display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#111110',
          borderTop: '1px solid #1e1c18',
          borderRadius: '16px 16px 0 0',
          padding: '18px 20px 50px',
          maxHeight: '75dvh', overflowY: 'auto',
          transform: shown ? 'translateY(0)' : 'translateY(100%)',
          transition: 'transform 0.32s cubic-bezier(0.16, 1, 0.3, 1)',
          scrollbarWidth: 'none', msOverflowStyle: 'none',
        }}
      >
        {/* Handle bar */}
        <div style={{
          width: 36, height: 3, background: '#2a2820',
          borderRadius: 2, margin: '0 auto 22px',
        }} />

        {item.title && (
          <p style={{
            fontFamily: SERIF, fontSize: 19, color: '#d8d6d0',
            margin: '0 0 20px', lineHeight: 1.4,
          }}>
            {item.title}
          </p>
        )}

        {item.meta?.map(({ label, value }) => value ? (
          <div key={label} style={{
            display: 'flex', gap: 14,
            padding: '10px 0', borderBottom: '1px solid #181614',
          }}>
            <span style={{
              fontFamily: MONO, fontSize: 7.5, color: '#2e2c28',
              letterSpacing: '0.1em', textTransform: 'uppercase',
              width: 88, flexShrink: 0, paddingTop: 2,
            }}>
              {label}
            </span>
            <span style={{
              fontFamily: MONO, fontSize: 9, color: '#5a5850',
              letterSpacing: '0.04em', lineHeight: 1.5, flex: 1,
            }}>
              {value}
            </span>
          </div>
        ) : null)}

        {item.externalUrl && (
          <a
            href={item.externalUrl}
            target="_blank"
            rel="noreferrer"
            onClick={e => e.stopPropagation()}
            style={{
              display: 'inline-block', marginTop: 22,
              fontFamily: MONO, fontSize: 9, color: '#7a7870',
              letterSpacing: '0.1em', textDecoration: 'none',
              borderBottom: '1px solid #2a2820', paddingBottom: 2,
            }}
          >
            OPEN SOURCE →
          </a>
        )}
      </div>
    </div>
  )
}
