import { useCallback, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Controls } from '@/components/Controls'
import { Gallery } from '@/components/Gallery'
import { Header } from '@/components/Header'
import { PhotoDrop } from '@/components/PhotoDrop'
import { Stage } from '@/components/Stage'
import { PasskeyProvider } from '@/hooks/usePasskeyWallet'
import { ALL_FRAMES } from '@/lib/frames'
import { type PhotoSource, type RatioId, makeSample, renderFrame } from '@/lib/render'

interface Photo {
  id: string
  src: PhotoSource
}

export default function App() {
  return (
    <PasskeyProvider>
      <Framey />
    </PasskeyProvider>
  )
}

function Framey() {
  const sample = useMemo<Photo>(() => ({ id: 'sample', src: makeSample() }), [])
  const [photo, setPhoto] = useState<Photo | null>(null)
  const [frameId, setFrameId] = useState(ALL_FRAMES[0].id)
  const [ratio, setRatio] = useState<RatioId>('16:9')
  const [caption, setCaption] = useState('')
  const [handle, setHandle] = useState('@yourhandle')
  const [avatar, setAvatar] = useState<PhotoSource | null>(null)
  const [crop, setCrop] = useState(false)
  const [paid, setPaid] = useState<Record<string, `0x${string}`>>({})

  const active = photo ?? sample
  const frame = ALL_FRAMES.find((f) => f.id === frameId) ?? ALL_FRAMES[0]

  const onPhoto = useCallback((src: PhotoSource) => {
    setPhoto({ id: crypto.randomUUID(), src })
  }, [])

  const onPaid = useCallback(
    (tx: `0x${string}`) => {
      if (!photo) return
      setPaid((p) => ({ ...p, [photo.id]: tx }))
      toast.success('Đã mở khoá HD cho ảnh này.')
    },
    [photo],
  )

  const download = (long: number, watermark: boolean, suffix: string) => {
    const canvas = document.createElement('canvas')
    renderFrame(canvas, active.src, frame, { ratio, long, caption, handle, avatar, crop, watermark })
    canvas.toBlob((blob) => {
      if (!blob) {
        toast.error('Không tạo được ảnh. Thử lại.')
        return
      }
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `framey-${frame.id}-${suffix}.png`
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    }, 'image/png')
  }

  const paidTx = photo ? paid[photo.id] : undefined

  return (
    <div className="min-h-dvh pb-24">
      <Header />
      <main className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="mb-6 max-w-2xl">
          <h1 className="display text-4xl font-bold text-balance sm:text-5xl">Một khung đẹp cho mỗi bài đăng.</h1>
          <p className="mt-3 text-pretty" style={{ color: 'var(--muted)' }}>
            Thả ảnh vào, xem trước hơn 300 khung ngay trên ảnh của bạn rồi chọn khung hợp với bài đăng trên X, web hay diễn đàn. Tải bản xem thử miễn phí, hoặc trả USDC để xuất HD không watermark.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
          <div className="scroll-thin space-y-4 lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:self-start lg:overflow-y-auto lg:overscroll-contain lg:pb-4 lg:pr-1">
            <PhotoDrop hasPhoto={Boolean(photo)} onPhoto={onPhoto} />
            <Stage photo={active.src} frame={frame} ratio={ratio} caption={caption} handle={handle} avatar={avatar} crop={crop} isSample={!photo} />
            <Controls
              ratio={ratio}
              caption={caption}
              handle={handle}
              onHandle={setHandle}
              crop={crop}
              onCrop={setCrop}
              avatar={avatar}
              onAvatar={setAvatar}
              onRatio={setRatio}
              onCaption={setCaption}
              hasPhoto={Boolean(photo)}
              paidTx={paidTx}
              onPaid={onPaid}
              onDownloadFree={() => download(1080, true, 'free')}
              onDownloadHd={() => download(2400, false, 'hd')}
            />
          </div>
          <Gallery photo={active.src} ratio={ratio} caption={caption} handle={handle} avatar={avatar} crop={crop} frameId={frameId} onSelect={setFrameId} onDestination={setRatio} />
        </div>
      </main>
    </div>
  )
}
