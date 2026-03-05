import { useState, useEffect } from 'react'

export function useRemovedBg(src, tolerance = 36) {
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (!src) return
    setResult(null)
    const img = new Image()
    img.crossOrigin = 'anonymous'

    img.onload = () => {
      try {
        const { naturalWidth: w, naturalHeight: h } = img
        const canvas = document.createElement('canvas')
        canvas.width = w; canvas.height = h
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0)
        const id = ctx.getImageData(0, 0, w, h)
        const d = id.data

        const pts = [
          [0,0],[w-1,0],[0,h-1],[w-1,h-1],
          [w>>1,0],[w>>1,h-1],[0,h>>1],[w-1,h>>1],
        ]
        let sr=0, sg=0, sb=0
        for (const [x,y] of pts) {
          const k=(y*w+x)*4; sr+=d[k]; sg+=d[k+1]; sb+=d[k+2]
        }
        const n=pts.length, bgR=sr/n, bgG=sg/n, bgB=sb/n

        for (let i=0; i<d.length; i+=4) {
          const dr=d[i]-bgR, dg=d[i+1]-bgG, db=d[i+2]-bgB
          const dist=Math.sqrt(dr*dr+dg*dg+db*db)
          if (dist < tolerance) d[i+3] = Math.round((dist/tolerance)*190)
        }
        ctx.putImageData(id, 0, 0)
        setResult(canvas.toDataURL('image/png'))
      } catch { setResult(src) }
    }

    img.onerror = () => setResult(src)
    img.src = src
  }, [src, tolerance])

  return result
}
