import { type FrameCtx, type Rect, rr } from './types'

export interface Pal {
  id: string
  name: string
  bg: string
  bg2: string
  ink: string
  paper: string
  a: string
  b: string
  c: string
}

const ALL: Pal[] = [
  { id: 'sunny', name: 'Nắng vàng', bg: '#ffd23f', bg2: '#fff3b0', ink: '#1a1a2e', paper: '#fffdf5', a: '#ff3b6b', b: '#2ec4f1', c: '#7bd389' },
  { id: 'candy', name: 'Kẹo hồng', bg: '#ff8fb8', bg2: '#ffe0ee', ink: '#2b1b3d', paper: '#fff8fb', a: '#7c5cff', b: '#ffd23f', c: '#3ddbd9' },
  { id: 'ocean', name: 'Biển xanh', bg: '#4cc9f0', bg2: '#d6f3ff', ink: '#0b2545', paper: '#f5fcff', a: '#ff7a59', b: '#ffd166', c: '#06d6a0' },
  { id: 'mint', name: 'Bạc hà', bg: '#7be0b0', bg2: '#e1fbee', ink: '#0d3b2e', paper: '#f6fff9', a: '#ff6b6b', b: '#ffd166', c: '#5b8def' },
  { id: 'grape', name: 'Nho tím', bg: '#8b5cf6', bg2: '#e9defe', ink: '#1b0f3b', paper: '#fbf9ff', a: '#ffcf33', b: '#ff5fa2', c: '#34d5c8' },
  { id: 'coral', name: 'San hô', bg: '#ff7f6e', bg2: '#ffe3dd', ink: '#3a120d', paper: '#fffaf8', a: '#1f6feb', b: '#ffd166', c: '#38d9a9' },
  { id: 'cream', name: 'Kem giấy', bg: '#f3ead8', bg2: '#fff8e8', ink: '#2c2a26', paper: '#fffdf7', a: '#c8402f', b: '#2f6f8f', c: '#d9a441' },
  { id: 'noir', name: 'Đêm', bg: '#17181c', bg2: '#2a2c33', ink: '#f4f1ea', paper: '#fdfcf8', a: '#ffcf33', b: '#ff5fa2', c: '#34d5c8' },
]

export function pals(...ids: string[]): Pal[] {
  return ids.map((id) => ALL.find((p) => p.id === id)).filter((p): p is Pal => Boolean(p))
}

export const DISPLAY = "'Space Grotesk', 'DM Sans', sans-serif"
export const MONO = "'JetBrains Mono', monospace"

export function seedOf(s: string) {
  return s.split('').reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 17)
}

export function rand(seed: number) {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

export function alpha(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}

export function fill(f: FrameCtx, color: string | CanvasGradient) {
  f.c.fillStyle = color
  f.c.fillRect(0, 0, f.W, f.H)
}

export function vGrad(f: FrameCtx, stops: [number, string][], y0 = 0, y1 = f.H) {
  const g = f.c.createLinearGradient(0, y0, 0, y1)
  for (const [o, col] of stops) g.addColorStop(o, col)
  return g
}

export function hardShadow(c: CanvasRenderingContext2D, r: Rect, dx: number, dy: number, color: string, inflate = 0) {
  c.save()
  c.fillStyle = color
  rr(c, r.x - inflate + dx, r.y - inflate + dy, r.w + inflate * 2, r.h + inflate * 2, r.r + inflate)
  c.fill()
  c.restore()
}

export function outline(c: CanvasRenderingContext2D, r: Rect, inflate: number, lw: number, color: string) {
  c.save()
  c.strokeStyle = color
  c.lineWidth = lw
  c.lineJoin = 'round'
  rr(c, r.x - inflate, r.y - inflate, r.w + inflate * 2, r.h + inflate * 2, r.r + inflate)
  c.stroke()
  c.restore()
}

export function halftone(f: FrameCtx, color: string, step: number, maxR: number) {
  const { c, W, H } = f
  c.save()
  c.fillStyle = color
  for (let y = 0, row = 0; y < H + step; y += step * 0.866, row++) {
    for (let x = (row % 2) * (step / 2); x < W + step; x += step) {
      const k = Math.max(0, 1 - (x / W + y / H) / 2)
      const r = maxR * (0.15 + 0.85 * k)
      c.beginPath()
      c.arc(x, y, r, 0, Math.PI * 2)
      c.fill()
    }
  }
  c.restore()
}

export function starPath(c: CanvasRenderingContext2D, cx: number, cy: number, ro: number, ri: number, points: number, rot = -Math.PI / 2) {
  c.beginPath()
  for (let i = 0; i < points * 2; i++) {
    const a = rot + (i * Math.PI) / points
    const r = i % 2 ? ri : ro
    if (i) c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
    else c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
  }
  c.closePath()
}

export function heart(c: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  c.beginPath()
  c.moveTo(cx, cy + s * 0.9)
  c.bezierCurveTo(cx - s * 1.6, cy - s * 0.1, cx - s * 0.7, cy - s * 1.2, cx, cy - s * 0.45)
  c.bezierCurveTo(cx + s * 0.7, cy - s * 1.2, cx + s * 1.6, cy - s * 0.1, cx, cy + s * 0.9)
  c.closePath()
}

export function squiggle(c: CanvasRenderingContext2D, x: number, y: number, len: number, amp: number, step: number) {
  c.beginPath()
  c.moveTo(x, y)
  for (let i = 0, d = 0; d < len; i++, d += step) {
    c.quadraticCurveTo(x + d + step / 2, y + (i % 2 ? amp : -amp), x + d + step, y)
  }
}

/** Rectangle outline with semicircle bumps pointing outwards (cloud / scallop edge). */
export function scallop(c: CanvasRenderingContext2D, r: Rect, inflate: number, bump: number) {
  const x0 = r.x - inflate
  const y0 = r.y - inflate
  const w = r.w + inflate * 2
  const h = r.h + inflate * 2
  const nx = Math.max(2, Math.round(w / (bump * 2)))
  const ny = Math.max(2, Math.round(h / (bump * 2)))
  const rx = w / nx / 2
  const ry = h / ny / 2
  c.moveTo(x0, y0)
  for (let i = 0; i < nx; i++) c.arc(x0 + rx * (2 * i + 1), y0, rx, Math.PI, Math.PI * 2, false)
  for (let i = 0; i < ny; i++) c.arc(x0 + w, y0 + ry * (2 * i + 1), ry, -Math.PI / 2, Math.PI / 2, false)
  for (let i = nx - 1; i >= 0; i--) c.arc(x0 + rx * (2 * i + 1), y0 + h, rx, 0, Math.PI, false)
  for (let i = ny - 1; i >= 0; i--) c.arc(x0, y0 + ry * (2 * i + 1), ry, Math.PI / 2, Math.PI * 1.5, false)
  c.closePath()
}

export function pill(f: FrameCtx, x: number, y: number, w: number, h: number, fillColor: string, stroke?: string, lw = 4) {
  const { c } = f
  c.save()
  rr(c, x, y, w, h, h / 2)
  c.fillStyle = fillColor
  c.fill()
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = lw
    c.stroke()
  }
  c.restore()
}

export function label(f: FrameCtx, s: string, x: number, y: number, size: number, color: string, opts: { align?: CanvasTextAlign; weight?: number; font?: string; max?: number; spacing?: number } = {}) {
  const { c } = f
  c.save()
  c.fillStyle = color
  c.textAlign = opts.align ?? 'left'
  c.textBaseline = 'middle'
  c.font = `${opts.weight ?? 700} ${size}px ${opts.font ?? DISPLAY}`
  if (opts.spacing) (c as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${opts.spacing}px`
  c.fillText(s, x, y, opts.max)
  c.restore()
}

export function measure(f: FrameCtx, s: string, size: number, weight = 700, font = DISPLAY) {
  f.c.save()
  f.c.font = `${weight} ${size}px ${font}`
  const w = f.c.measureText(s).width
  f.c.restore()
  return w
}

export function handleOf(f: FrameCtx) {
  return f.handle || '@yourhandle'
}
