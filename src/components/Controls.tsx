import { Download } from 'lucide-react'
import { type PhotoSource, RATIOS, type RatioId } from '@/lib/render'
import { AvatarPicker } from './AvatarPicker'
import { HdUnlock } from './HdUnlock'

interface Props {
  ratio: RatioId
  caption: string
  handle: string
  onHandle: (h: string) => void
  crop: boolean
  onCrop: (v: boolean) => void
  avatar: PhotoSource | null
  onAvatar: (a: PhotoSource | null) => void
  onRatio: (r: RatioId) => void
  onCaption: (c: string) => void
  hasPhoto: boolean
  paidTx: `0x${string}` | undefined
  onPaid: (tx: `0x${string}`) => void
  onDownloadFree: () => void
  onDownloadHd: () => void
}

export function Controls({ ratio, caption, handle, onHandle, crop, onCrop, avatar, onAvatar, onRatio, onCaption, hasPhoto, paidTx, onPaid, onDownloadFree, onDownloadHd }: Props) {
  return (
    <section className="glass space-y-4 rounded-3xl p-4">
      <div>
        <div className="mb-1.5 text-[11px] font-semibold uppercase" style={{ color: 'var(--subtle)', letterSpacing: '0.08em' }}>
          Tỉ lệ ảnh
        </div>
        <div className="flex flex-wrap gap-1.5">
          {RATIOS.map((r) => {
            const on = ratio === r.id
            return (
              <button
                key={r.id}
                onClick={() => onRatio(r.id)}
                aria-pressed={on}
                className="min-h-11 rounded-full px-4 text-sm font-medium tabular-nums transition-all active:scale-[0.97]"
                style={on ? { background: 'var(--accent)', color: '#fff' } : { background: 'var(--surface-muted)', color: 'var(--ink-2)' }}
              >
                {r.label}
              </button>
            )
          })}
        </div>
      </div>

      <label className="inner flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2">
        <span className="text-xs text-pretty" style={{ color: 'var(--ink-2)' }}>
          <span className="block text-sm font-medium">Cắt ảnh cho đầy khung</span>
          Tắt: giữ nguyên toàn bộ ảnh, phần thừa được làm mờ.
        </span>
        <input type="checkbox" checked={crop} onChange={(e) => onCrop(e.target.checked)} className="size-5 shrink-0 accent-[var(--accent)]" />
      </label>

      <AvatarPicker avatar={avatar} onChange={onAvatar} />

      <label className="block">
        <span className="mb-1.5 block text-[11px] font-semibold uppercase" style={{ color: 'var(--subtle)', letterSpacing: '0.08em' }}>
          Handle X (hiện trên khung Creator)
        </span>
        <input
          value={handle}
          onChange={(e) => onHandle(e.target.value.slice(0, 24))}
          placeholder="@yourhandle"
          spellCheck={false}
          className="inner mono min-h-11 w-full rounded-xl px-3 text-sm outline-none focus:ring-2"
          style={{ '--tw-ring-color': 'var(--focus)' } as React.CSSProperties}
        />
      </label>

      <label className="block">
        <span className="mb-1.5 block text-[11px] font-semibold uppercase" style={{ color: 'var(--subtle)', letterSpacing: '0.08em' }}>
          Chú thích (tuỳ chọn)
        </span>
        <input
          value={caption}
          onChange={(e) => onCaption(e.target.value.slice(0, 60))}
          placeholder="Hiện trên Polaroid, thanh URL, tiêu đề..."
          className="inner min-h-11 w-full rounded-xl px-3 text-sm outline-none focus:ring-2"
          style={{ '--tw-ring-color': 'var(--focus)' } as React.CSSProperties}
        />
      </label>

      <button
        onClick={onDownloadFree}
        disabled={!hasPhoto}
        className="inner flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold transition-all hover:scale-[1.01] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Download className="size-4" /> Tải bản miễn phí (1080px, có watermark)
      </button>

      <HdUnlock paidTx={paidTx} onPaid={onPaid} onDownloadHd={onDownloadHd} disabled={!hasPhoto} />
    </section>
  )
}
