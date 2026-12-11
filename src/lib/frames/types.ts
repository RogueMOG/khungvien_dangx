export type CategoryId = 'sample' | 'soft' | 'creator' | 'retro' | 'editorial' | 'playful' | 'shape' | 'classic' | 'color' | 'photo' | 'neon' | 'pattern' | 'mockup' | 'social'

export interface Rect {
  x: number
  y: number
  w: number
  h: number
  /** corner radius of the photo area */
  r: number
}

export interface FrameCtx {
  c: CanvasRenderingContext2D
  W: number
  H: number
  /** resolution independent unit: min(W, H) / 1000 */
  u: number
  rect: Rect
  caption: string
  /** social handle shown on creator frames, e.g. @name */
  handle: string
  /** the user's photo, for frames that echo it (e.g. a blurred backdrop) */
  src?: { el: CanvasImageSource; w: number; h: number }
  /** optional user avatar that replaces the default badge / initial */
  avatar?: { el: CanvasImageSource; w: number; h: number }
}

export interface FrameDef {
  id: string
  name: string
  category: CategoryId
  layout: (W: number, H: number, u: number) => Rect
  /** rotate the photo (and anything drawn through tilted()) around the photo centre, in radians */
  tilt?: number
  /** custom outline for the photo; inflate grows it outwards. Defaults to a rounded rect. */
  shape?: (c: CanvasRenderingContext2D, rect: Rect, inflate: number, u: number) => void
  /** painted before the photo */
  back: (f: FrameCtx) => void
  /** painted after the photo */
  front?: (f: FrameCtx) => void
}

/** Draw an image to cover a d x d square centred on (cx, cy). The caller sets the clip. */
export function drawCover(c: CanvasRenderingContext2D, img: { el: CanvasImageSource; w: number; h: number }, cx: number, cy: number, d: number) {
  const k = Math.max(d / img.w, d / img.h)
  c.imageSmoothingQuality = 'high'
  c.drawImage(img.el, cx - (img.w * k) / 2, cy - (img.h * k) / 2, img.w * k, img.h * k)
}

export function tilted(f: FrameCtx, angle: number, fn: () => void) {
  const { c, rect } = f
  const cx = rect.x + rect.w / 2
  const cy = rect.y + rect.h / 2
  c.save()
  c.translate(cx, cy)
  c.rotate(angle)
  c.translate(-cx, -cy)
  fn()
  c.restore()
}

export function pad(W: number, H: number, t: number, r: number, b: number, l: number, radius = 0): Rect {
  return { x: l, y: t, w: W - l - r, h: H - t - b, r: radius }
}

export function rr(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2))
  c.beginPath()
  c.moveTo(x + rad, y)
  c.arcTo(x + w, y, x + w, y + h, rad)
  c.arcTo(x + w, y + h, x, y + h, rad)
  c.arcTo(x, y + h, x, y, rad)
  c.arcTo(x, y, x + w, y, rad)
  c.closePath()
}

export function fillAll(f: FrameCtx, fill: string | CanvasGradient | CanvasPattern) {
  f.c.fillStyle = fill
  f.c.fillRect(0, 0, f.W, f.H)
}

export function linearBg(f: FrameCtx, from: string, to: string, angle = 135) {
  const a = (angle * Math.PI) / 180
  const cx = f.W / 2
  const cy = f.H / 2
  const len = Math.abs(f.W * Math.cos(a)) / 2 + Math.abs(f.H * Math.sin(a)) / 2
  const g = f.c.createLinearGradient(cx - Math.cos(a) * len, cy - Math.sin(a) * len, cx + Math.cos(a) * len, cy + Math.sin(a) * len)
  g.addColorStop(0, from)
  g.addColorStop(1, to)
  return g
}

export function strokeRR(f: FrameCtx, inset: number, color: string, width: number, radius?: number, dash?: number[]) {
  const { c, rect } = f
  c.save()
  c.strokeStyle = color
  c.lineWidth = width
  c.setLineDash(dash ?? [])
  rr(c, rect.x - inset, rect.y - inset, rect.w + inset * 2, rect.h + inset * 2, radius ?? Math.max(0, rect.r + inset))
  c.stroke()
  c.restore()
}

export function text(
  f: FrameCtx,
  value: string,
  x: number,
  y: number,
  size: number,
  color: string,
  opts: { align?: CanvasTextAlign; font?: string; weight?: number; italic?: boolean; maxWidth?: number } = {},
) {
  const { c } = f
  c.save()
  c.fillStyle = color
  c.textAlign = opts.align ?? 'left'
  c.textBaseline = 'middle'
  c.font = `${opts.italic ? 'italic ' : ''}${opts.weight ?? 500} ${size}px ${opts.font ?? "'DM Sans', sans-serif"}`
  c.fillText(value, x, y, opts.maxWidth)
  c.restore()
}
