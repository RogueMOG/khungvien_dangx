import { useEffect, useRef } from 'react'
import type { FrameDef } from '@/lib/frames'
import { type PhotoSource, type RatioId, renderFrame } from '@/lib/render'

interface Props {
  photo: PhotoSource
  frame: FrameDef
  ratio: RatioId
  caption: string
  handle: string
  avatar: PhotoSource | null
  crop: boolean
  isSample: boolean
}

export function Stage({ photo, frame, ratio, caption, handle, avatar, crop, isSample }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (ref.current) renderFrame(ref.current, photo, frame, { ratio, long: 1400, caption, handle, avatar, crop, watermark: false })
  }, [photo, frame, ratio, caption, handle, avatar, crop])

  return (
    <div className="glass rounded-3xl p-3">
      <div className="checker flex min-h-[260px] items-center justify-center rounded-2xl p-3">
        <canvas ref={ref} className="max-h-[min(46vh,460px)] max-w-full rounded-md" style={{ boxShadow: '0 10px 40px rgba(18,45,69,0.18)' }} />
      </div>
      <div className="flex items-center justify-between px-2 pt-3 pb-1">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{frame.name}</div>
          <div className="text-xs" style={{ color: 'var(--muted)' }}>
            {isSample ? 'Đang xem trên ảnh mẫu. Chọn ảnh của bạn để thử.' : 'Xem trước trên ảnh của bạn'}
          </div>
        </div>
      </div>
    </div>
  )
}
