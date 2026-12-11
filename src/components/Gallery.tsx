import { Search } from 'lucide-react'
import { useDeferredValue, useMemo, useState } from 'react'
import { ALL_FRAMES, CATEGORIES, DESTINATIONS, type CategoryId } from '@/lib/frames'
import { type PhotoSource, type RatioId, canvasSize } from '@/lib/render'
import { FrameThumb } from './FrameThumb'

interface Props {
  photo: PhotoSource
  ratio: RatioId
  caption: string
  handle: string
  avatar: PhotoSource | null
  crop: boolean
  frameId: string
  onSelect: (id: string) => void
  onDestination: (ratio: RatioId) => void
}

export function Gallery({ photo, ratio, caption, handle, avatar, crop, frameId, onSelect, onDestination }: Props) {
  const [category, setCategory] = useState<CategoryId | 'all'>('sample')
  const [query, setQuery] = useState('')
  const [dest, setDest] = useState<string | null>(null)
  const deferredCaption = useDeferredValue(caption)
  const deferredHandle = useDeferredValue(handle)

  const aspect = ratio === 'auto' ? 1.3 : (() => { const { W, H } = canvasSize(ratio, photo, 360); return W / H })()

  const frames = useMemo(() => {
    const q = query.trim().toLowerCase()
    const d = DESTINATIONS.find((x) => x.id === dest)
    return ALL_FRAMES.filter((f) => {
      if (category !== 'all' && f.category !== category) return false
      if (d && !d.categories.includes(f.category)) return false
      return !q || f.name.toLowerCase().includes(q)
    })
  }, [category, query, dest])

  return (
    <section className="glass rounded-3xl p-4 sm:p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="display text-2xl font-bold text-balance">{ALL_FRAMES.length} khung ảnh</h2>
          <p className="mt-0.5 text-sm" style={{ color: 'var(--muted)' }}>
            Đang hiển thị {frames.length} khung trên chính ảnh của bạn.
          </p>
        </div>
        <label className="inner flex min-h-11 items-center gap-2 rounded-full px-4">
          <Search className="size-4" style={{ color: 'var(--subtle)' }} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm khung..."
            className="w-36 bg-transparent text-sm outline-none"
            aria-label="Tìm khung"
          />
        </label>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 text-[11px] font-semibold uppercase" style={{ color: 'var(--subtle)', letterSpacing: '0.08em' }}>
          Bạn sẽ đăng ở đâu?
        </div>
        <div className="flex flex-wrap gap-2">
          {DESTINATIONS.map((d) => {
            const on = dest === d.id
            return (
              <button
                key={d.id}
                onClick={() => {
                  setDest(on ? null : d.id)
                  if (!on) onDestination(d.ratio)
                }}
                aria-pressed={on}
                className="min-h-11 rounded-full px-4 text-sm font-medium transition-all active:scale-[0.97]"
                style={on ? { background: 'var(--accent)', color: '#fff' } : { background: 'var(--surface-muted)', color: 'var(--ink-2)' }}
              >
                {d.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="scroll-thin -mx-1 mt-4 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {CATEGORIES.map((c) => {
          const on = category === c.id
          return (
            <button
              key={c.id}
              onClick={() => setCategory(c.id)}
              title={c.hint}
              aria-pressed={on}
              className="min-h-11 shrink-0 rounded-full px-4 text-sm font-medium transition-colors"
              style={on ? { background: 'var(--surface-strong)', border: '1px solid var(--border-strong)', color: 'var(--ink)' } : { color: 'var(--muted)', border: '1px solid transparent' }}
            >
              {c.label}
            </button>
          )
        })}
      </div>

      {frames.length === 0 ? (
        <p className="py-12 text-center text-sm" style={{ color: 'var(--muted)' }}>
          Không có khung nào khớp. Thử bỏ bộ lọc hoặc từ khoá.
        </p>
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-1 sm:grid-cols-3 xl:grid-cols-4">
          {frames.map((f) => (
            <FrameThumb key={f.id} frame={f} photo={photo} ratio={ratio} caption={deferredCaption} handle={deferredHandle} avatar={avatar} crop={crop} selected={f.id === frameId} aspect={aspect} onSelect={onSelect} />
          ))}
        </div>
      )}
    </section>
  )
}
