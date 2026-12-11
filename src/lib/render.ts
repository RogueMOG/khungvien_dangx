import type { FrameDef } from './frames'
import { rr } from './frames/types'

export interface PhotoSource {
  el: CanvasImageSource
  w: number
  h: number
}

export type RatioId = 'auto' | '16:9' | '1:1' | '4:5' | '4:3'

export const RATIOS: { id: RatioId; label: string }[] = [
  { id: 'auto', label: 'Vừa ảnh' },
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
  avatar?: PhotoSource | null
  /** crop the photo to fill the frame; off by default so nothing in the photo is cut */
  crop?: boolean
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

function dims(r: number, long: number) {
  return r >= 1 ? { W: Math.round(long), H: Math.round(long / r) } : { W: Math.round(long * r), H: Math.round(long) }
}

/**
 * Canvas size for "Vừa ảnh": search for the canvas aspect at which this frame's photo
 * area has the same aspect as the photo, so the whole photo fits without cropping or bars.
 */
export function fitCanvasSize(frame: FrameDef, src: PhotoSource, long: number) {
  const target = src.w / src.h
  const aspectAt = (r: number) => {
    const { W, H } = dims(r, long)
    const rect = frame.layout(W, H, Math.min(W, H) / 1000)
    return rect.w / rect.h
  }
  let lo = 0.4
  let hi = 2.8
  for (let i = 0; i < 26; i++) {
    const mid = (lo + hi) / 2
    if (aspectAt(mid) < target) lo = mid
    else hi = mid
  }
  return dims((lo + hi) / 2, long)
}

/** Canvas size for any ratio option, taking the frame into account for "Vừa ảnh". */
export function sizeFor(frame: FrameDef, src: PhotoSource, ratio: RatioId, long: number) {
  return ratio === 'auto' ? fitCanvasSize(frame, src, long) : canvasSize(ratio, src, long)
}

/** Soft blurred copy of the photo that fills a rectangle (used behind a photo that is not cropped). */
function blurFill(c: CanvasRenderingContext2D, src: PhotoSource, x: number, y: number, w: number, h: number) {
  const tw0 = 24
  const th0 = Math.max(8, Math.round((tw0 * h) / w))
  let cur = document.createElement('canvas')
  cur.width = tw0
  cur.height = th0
  const k = Math.max(tw0 / src.w, th0 / src.h) * 1.1
  cur.getContext('2d')?.drawImage(src.el, (tw0 - src.w * k) / 2, (th0 - src.h * k) / 2, src.w * k, src.h * k)
  while (cur.width < w) {
    const nw = Math.min(Math.ceil(w), cur.width * 3)
    const next = document.createElement('canvas')
    next.width = nw
    next.height = Math.max(1, Math.round((nw * h) / w))
    const nc = next.getContext('2d')
    if (nc) {
      nc.imageSmoothingEnabled = true
      nc.imageSmoothingQuality = 'high'
      nc.drawImage(cur, 0, 0, cur.width, cur.height, 0, 0, next.width, next.height)
    }
    cur = next
  }
  c.drawImage(cur, x, y, w, h)
  c.fillStyle = 'rgba(0,0,0,0.14)'
  c.fillRect(x, y, w, h)
}

export function renderFrame(canvas: HTMLCanvasElement, src: PhotoSource, frame: FrameDef, opts: RenderOptions) {
  const { W, H } = sizeFor(frame, src, opts.ratio, opts.long)
  canvas.width = W
  canvas.height = H
  const c = canvas.getContext('2d')
  if (!c) return
  const u = Math.min(W, H) / 1000
  const rect = frame.layout(W, H, u)
  const f = { c, W, H, u, rect, caption: opts.caption.trim(), handle: opts.handle.trim(), src, avatar: opts.avatar ?? undefined }

  c.clearRect(0, 0, W, H)
  frame.back(f)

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
  c.imageSmoothingQuality = 'high'
  const fitScale = Math.min(rect.w / src.w, rect.h / src.h)
  const fillScale = Math.max(rect.w / src.w, rect.h / src.h)
  const mismatch = fillScale / fitScale - 1 > 0.015
  const scale = opts.crop || !mismatch ? fillScale : fitScale
  if (!opts.crop && mismatch) blurFill(c, src, rect.x, rect.y, rect.w, rect.h)
  const dw = src.w * scale
  const dh = src.h * scale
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

/** Centre-cropped 512px square, enough for a badge and light on memory. */
export async function loadAvatar(file: File): Promise<PhotoSource> {
  const p = await loadPhoto(file)
  const d = 512
  const cv = document.createElement('canvas')
  cv.width = d
  cv.height = d
  const k = Math.max(d / p.w, d / p.h)
  const c = cv.getContext('2d')
  if (c) {
    c.imageSmoothingQuality = 'high'
    c.drawImage(p.el, (d - p.w * k) / 2, (d - p.h * k) / 2, p.w * k, p.h * k)
  }
  return { el: cv, w: d, h: d }
}
