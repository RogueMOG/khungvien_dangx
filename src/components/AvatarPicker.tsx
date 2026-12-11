import { Fingerprint, ImagePlus, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { type PhotoSource, loadAvatar } from '@/lib/render'

interface Props {
  avatar: PhotoSource | null
  onChange: (a: PhotoSource | null) => void
}

export function AvatarPicker({ avatar, onChange }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const preview = useRef<HTMLCanvasElement>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const cv = preview.current
    const c = cv?.getContext('2d')
    if (!cv || !c || !avatar) return
    c.clearRect(0, 0, cv.width, cv.height)
    c.drawImage(avatar.el, 0, 0, cv.width, cv.height)
  }, [avatar])

  const pick = async (file: File | undefined) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Vui lòng chọn một tệp ảnh.')
      return
    }
    setBusy(true)
    try {
      onChange(await loadAvatar(file))
    } catch {
      toast.error('Không đọc được ảnh avatar này.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <span className="mb-1.5 block text-[11px] font-semibold uppercase" style={{ color: 'var(--subtle)', letterSpacing: '0.08em' }}>
        Avatar (tuỳ chọn)
      </span>
      <div className="inner flex items-center gap-3 rounded-xl p-2.5">
        <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full" style={{ background: 'var(--surface-muted)' }}>
          {avatar ? <canvas ref={preview} width={96} height={96} className="size-12" /> : <Fingerprint className="size-5" style={{ color: 'var(--subtle)' }} />}
        </div>
        <p className="min-w-0 flex-1 text-xs text-pretty" style={{ color: 'var(--muted)' }}>
          {avatar ? 'Avatar của bạn thay cho huy hiệu mặc định.' : 'Để trống để giữ huy hiệu mặc định của khung.'}
        </p>
        <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => void pick(e.target.files?.[0])} />
        <div className="flex shrink-0 gap-1.5">
          <button
            onClick={() => input.current?.click()}
            disabled={busy}
            aria-label={avatar ? 'Đổi avatar' : 'Tải avatar'}
            className="inline-flex size-11 items-center justify-center rounded-full disabled:opacity-50"
            style={{ background: 'var(--surface-muted)', color: 'var(--ink-2)' }}
          >
            <ImagePlus className="size-4" />
          </button>
          {avatar && (
            <button
              onClick={() => onChange(null)}
              aria-label="Dùng huy hiệu mặc định"
              className="inline-flex size-11 items-center justify-center rounded-full"
              style={{ background: 'var(--surface-muted)', color: 'var(--ink-2)' }}
            >
              <RotateCcw className="size-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
