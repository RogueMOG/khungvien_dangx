import type { FrameDef } from './frames'
import { rr } from './frames/types'

export interface PhotoSource {
  el: CanvasImageSource
  w: number
  h: number
}

export type RatioId = 'auto' | '16:9' | '1:1' | '4:5' | '4:3'

export const RATIOS: { id: RatioId; label: string }[] = [
  { id: 'auto', label: 'Theo ảnh' },
  { id: '16:9', label: '16:9' },
  { id: '4:3', label: '4:3' },
  { id: '1:1', label: '1:1' },
  { id: '4:5', label: '4:5' },
]

export interface RenderOptions {
  ratio: RatioId
  /** long side in pixels */
  long: number
  caption: string
  handle: string
  watermark: boolean
}

function ratioValue(ratio: RatioId, src: PhotoSource): number {
  switch (ratio) {
    case '16:9':
      return 16 / 9
    case '4:3':
      return 4 / 3
    case '1:1':
      return 1
    case '4:5':
      return 4 / 5
    default:
      return Math.min(2, Math.max(0.6, src.w / src.h))
  }
}

export function canvasSize(ratio: RatioId, src: PhotoSource, long: number) {
  const r = ratioValue(ratio, src)
  return r >= 1 ? { W: Math.round(long), H: Math.round(long / r) } : { W: Math.round(long * r), H: Math.round(long) }
}

export function renderFrame(canvas: HTMLCanvasElement, src: PhotoSource, frame: FrameDef, opts: RenderOptions) {
  const { W, H } = canvasSize(opts.ratio, src, opts.long)
  canvas.width = W
  canvas.height = H
  const c = canvas.getContext('2d')
  if (!c) return
  const u = Math.min(W, H) / 1000
  const rect = frame.layout(W, H, u)
  const f = { c, W, H, u, rect, caption: opts.caption.trim(), handle: opts.handle.trim(), src }

  c.clearRect(0, 0, W, H)
  frame.back(f)

  // photo, cover-cropped into the frame's photo area
  c.save()
  if (frame.tilt) {
    const cx = rect.x + rect.w / 2
    const cy = rect.y + rect.h / 2
    c.translate(cx, cy)
    c.rotate(frame.tilt)
    c.translate(-cx, -cy)
  }
  if (frame.shape) {
    c.beginPath()
    frame.shape(c, rect, 0, u)
  } else {
    rr(c, rect.x, rect.y, rect.w, rect.h, rect.r)
  }
  c.clip()
  const scale = Math.max(rect.w / src.w, rect.h / src.h)
  const dw = src.w * scale
  const dh = src.h * scale
  c.imageSmoothingQuality = 'high'
  c.drawImage(src.el, rect.x + (rect.w - dw) / 2, rect.y + (rect.h - dh) / 2, dw, dh)
  c.restore()

  frame.front?.(f)

  if (opts.watermark) drawWatermark(c, W, H, u)
}

function drawWatermark(c: CanvasRenderingContext2D, W: number, H: number, u: number) {
  const label = 'Framey - free preview'
  const size = Math.max(12, 22 * u)
  c.save()
  c.font = `600 ${size}px 'DM Sans', sans-serif`
  const tw = c.measureText(label).width
  const padX = size * 0.8
  const h = size * 2
  const x = W - tw - padX * 2 - size
  const y = H - h - size
  c.fillStyle = 'rgba(13,27,47,0.72)'
  rr(c, x, y, tw + padX * 2, h, h / 2)
  c.fill()
  c.fillStyle = '#ffffff'
  c.textBaseline = 'middle'
  c.fillText(label, x + padX, y + h / 2)
  c.restore()
}

export async function loadPhoto(file: File): Promise<PhotoSource> {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.decoding = 'async'
    img.src = url
    await img.decode()
    // rasterise once so every frame redraw is cheap and the object URL can be freed
    const max = 3200
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight))
    const cv = document.createElement('canvas')
    cv.width = Math.round(img.naturalWidth * k)
    cv.height = Math.round(img.naturalHeight * k)
    cv.getContext('2d')?.drawImage(img, 0, 0, cv.width, cv.height)
    return { el: cv, w: cv.width, h: cv.height }
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** A neutral generated scene so the gallery is browsable before a photo is chosen. */
export function makeSample(): PhotoSource {
  const w = 1200
  const h = 800
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  const c = cv.getContext('2d')
  if (c) {
    const g = c.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, '#7cc4ff')
    g.addColorStop(0.55, '#c9b8ff')
    g.addColorStop(1, '#ffc4a8')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.fillStyle = 'rgba(255,255,255,0.85)'
    c.beginPath()
    c.arc(w * 0.72, h * 0.3, 90, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = 'rgba(18,45,69,0.55)'
    c.beginPath()
    c.moveTo(0, h)
    c.lineTo(w * 0.28, h * 0.5)
    c.lineTo(w * 0.5, h * 0.78)
    c.lineTo(w * 0.7, h * 0.46)
    c.lineTo(w, h * 0.85)
    c.lineTo(w, h)
    c.closePath()
    c.fill()
  }
  return { el: cv, w, h }
}
