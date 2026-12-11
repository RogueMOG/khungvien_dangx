import { memo, useEffect, useRef, useState } from 'react'
import type { FrameDef } from '@/lib/frames'
import { type PhotoSource, type RatioId, renderFrame } from '@/lib/render'

interface Props {
  frame: FrameDef
  photo: PhotoSource
  ratio: RatioId
  caption: string
  handle: string
  avatar: PhotoSource | null
  crop: boolean
  selected: boolean
  aspect: number
  onSelect: (id: string) => void
}

function FrameThumbBase({ frame, photo, ratio, caption, handle, avatar, crop, selected, aspect, onSelect }: Props) {
  const wrap = useRef<HTMLButtonElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true)
          io.disconnect()
        }
      },
      { rootMargin: '200px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (seen && canvas.current) renderFrame(canvas.current, photo, frame, { ratio, long: 360, caption, handle, avatar, crop, watermark: false })
  }, [seen, photo, frame, ratio, caption, handle, avatar, crop])

  return (
    <button
      ref={wrap}
      onClick={() => onSelect(frame.id)}
      aria-pressed={selected}
      aria-label={frame.name}
      className="group flex flex-col gap-1.5 rounded-2xl p-1.5 text-left transition-all hover:scale-[1.02] active:scale-[0.98]"
      style={{
        background: selected ? 'var(--surface-strong)' : 'transparent',
        boxShadow: selected ? '0 0 0 2px var(--accent), 0 8px 20px rgba(18,45,69,0.12)' : 'none',
      }}
    >
      <div className="checker flex w-full items-center justify-center overflow-hidden rounded-xl" style={{ aspectRatio: String(aspect) }}>
        <canvas ref={canvas} className="max-h-full max-w-full" style={{ opacity: seen ? 1 : 0, transition: 'opacity .2s' }} />
      </div>
      <span className="truncate px-1 text-[11px] font-medium" style={{ color: selected ? 'var(--ink)' : 'var(--muted)' }}>
        {frame.name}
      </span>
    </button>
  )
}

export const FrameThumb = memo(FrameThumbBase)
