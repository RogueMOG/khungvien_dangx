import { type Theme, hexA, xLogo } from './creator-draw'
import { type FrameCtx, rr } from './types'

type Pt = [number, number]

/** Closed polygon whose corners are softened with arcTo, for smooth plates and bars. */
function roundedPoly(c: CanvasRenderingContext2D, pts: Pt[], r: number) {
  const n = pts.length
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const start = mid(pts[n - 1], pts[0])
  c.moveTo(start[0], start[1])
  for (let i = 0; i < n; i++) {
    const p = pts[i]
    const m = mid(p, pts[(i + 1) % n])
    c.arcTo(p[0], p[1], m[0], m[1], r)
  }
  c.closePath()
}

function shrink(pts: Pt[], d: number): Pt[] {
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length
  const cy = pts.reduce((a, p) => a + p[1], 0) / pts.length
  return pts.map(([x, y]) => {
    const dx = cx - x
    const dy = cy - y
    const len = Math.hypot(dx, dy) || 1
    return [x + (dx / len) * d, y + (dy / len) * d] as Pt
  })
}

interface NeonOpts {
  lw: number
  core: string | CanvasGradient
  glow: string
  /** overall brightness of the bloom, 1 = reference */
  power?: number
  hot?: boolean
}

/**
 * Layered neon stroke: wide additive bloom, tighter halo, solid core and a thin white-hot centre.
 * Round joins and caps keep every turn smooth.
 */
function neon(f: FrameCtx, path: (c: CanvasRenderingContext2D) => void, o: NeonOpts) {
  const { c, u } = f
  const p = o.power ?? 1
  const pass = (lw: number, a: number, blur: number, style: string | CanvasGradient) => {
    c.save()
    c.lineJoin = 'round'
    c.lineCap = 'round'
    c.strokeStyle = style
    c.lineWidth = lw
    c.globalAlpha = Math.min(1, a)
    c.shadowColor = o.glow
    c.shadowBlur = blur * u
    path(c)
    c.stroke()
    c.restore()
  }
  c.save()
  c.globalCompositeOperation = 'lighter'
  pass(o.lw * 7, 0.06 * p, 64, o.glow)
  pass(o.lw * 3.4, 0.15 * p, 34, o.glow)
  pass(o.lw * 1.9, 0.34 * p, 14, o.glow)
  c.restore()
  pass(o.lw, 1, 3, o.core)
  if (o.hot !== false) pass(o.lw * 0.36, 0.85, 0, '#fffbe8')
}

/** Double neon outline around the photo: a fine outer line and a bold inner line. */
export function proRing(f: FrameCtx, t: Theme) {
  const { u, rect } = f
  const ring = (i: number) => (c: CanvasRenderingContext2D) => rr(c, rect.x - i, rect.y - i, rect.w + i * 2, rect.h + i * 2, rect.r + i)
  neon(f, ring(23 * u), { lw: 2.4 * u, core: hexA(t.accent, 0.95), glow: t.accent, power: 0.8, hot: false })
  neon(f, ring(10 * u), { lw: 5.4 * u, core: t.hi, glow: t.accent, power: 1.05 })
}

/** Thin four-point star with a white-hot core. */
export function proSparkle(f: FrameCtx, t: Theme, x: number, y: number, s: number) {
  const { c } = f
  c.save()
  c.shadowColor = t.accent
  c.shadowBlur = s * 1.2
  c.fillStyle = '#fff4c2'
  c.beginPath()
  c.moveTo(x, y - s)
  c.quadraticCurveTo(x + s * 0.1, y - s * 0.1, x + s, y)
  c.quadraticCurveTo(x + s * 0.1, y + s * 0.1, x, y + s)
  c.quadraticCurveTo(x - s * 0.1, y + s * 0.1, x - s, y)
  c.quadraticCurveTo(x - s * 0.1, y - s * 0.1, x, y - s)
  c.fill()
  c.shadowBlur = 0
  c.fillStyle = '#ffffff'
  c.beginPath()
  c.arc(x, y, s * 0.13, 0, Math.PI * 2)
  c.fill()
  c.restore()
}

function stripes(f: FrameCtx, x: number, y: number, n: number, w: number, h: number, gap: number, color: string) {
  const { c, u } = f
  c.save()
  c.fillStyle = color
  c.shadowColor = color
  c.shadowBlur = 9 * u
  const slant = h * 0.62
  for (let i = 0; i < n; i++) {
    const x0 = x + i * (w + gap)
    c.beginPath()
    roundedPoly(c, [[x0 + slant, y], [x0 + slant + w, y], [x0 + w, y + h], [x0, y + h]], 1.6 * u)
    c.fill()
  }
  c.restore()
}

/**
 * Raised tab above the top border: a lifted neon line that eases down onto the border with a
 * smooth curve, a dark plate holding framed hazard stripes, and a fading guide line.
 */
export function proTab(f: FrameCtx, t: Theme, coinX: number, R: number) {
  const { c, u, rect } = f
  const yb = rect.y - 10 * u
  const yr = rect.y - 42 * u
  const xs = coinX + R * 0.7
  const xe = xs + 330 * u
  const xb = xe + 46 * u
  const lift = (cc: CanvasRenderingContext2D) => {
    cc.moveTo(xs, yr)
    cc.lineTo(xe, yr)
    cc.bezierCurveTo(xe + 26 * u, yr, xb - 26 * u, yb, xb, yb)
  }
  c.save()
  c.beginPath()
  lift(c)
  c.lineTo(xb, yb - 5 * u)
  c.lineTo(xs, yb - 5 * u)
  c.closePath()
  c.fillStyle = 'rgba(8,6,2,0.97)'
  c.fill()
  c.restore()
  neon(f, lift, { lw: 4 * u, core: t.hi, glow: t.accent, power: 1.1 })

  const fade = c.createLinearGradient(xs + 90 * u, 0, xe + 30 * u, 0)
  fade.addColorStop(0, hexA(t.accent, 0))
  fade.addColorStop(1, hexA(t.accent, 0.85))
  neon(f, (cc) => {
    cc.moveTo(xs + 90 * u, yr - 9 * u)
    cc.lineTo(xe + 6 * u, yr - 9 * u)
    cc.bezierCurveTo(xe + 32 * u, yr - 9 * u, xb - 20 * u, yb - 9 * u, xb + 16 * u, yb - 9 * u)
  }, { lw: 1.8 * u, core: fade, glow: t.accent, power: 0.35, hot: false })

  const px = xs + 34 * u
  const ph = 21 * u
  const py = yr + 6 * u
  neon(f, (cc) => roundedPoly(cc, [[px + 9 * u, py], [px + 132 * u, py], [px + 122 * u, py + ph], [px, py + ph]], 4 * u), {
    lw: 2 * u,
    core: hexA(t.hi, 0.9),
    glow: t.accent,
    power: 0.5,
    hot: false,
  })
  stripes(f, px + 18 * u, py + 4 * u, 4, 11 * u, ph - 8 * u, 8 * u, t.accent)
}

/**
 * Handle plate at the bottom right: bevelled left edge with soft corners, a double neon outline,
 * a curved link back to the border, and a framed stripe bar with guide lines that fade out to the left.
 */
export function proTag(f: FrameCtx, t: Theme, rightX: number, h: number) {
  const { c, u, rect } = f
  const handle = f.handle || '@yourhandle'
  const bottom = rect.y + rect.h
  const yb = bottom + 10 * u
  const y = bottom + 26 * u
  c.save()
  c.font = `700 ${h * 0.4}px 'Space Grotesk', 'DM Sans', sans-serif`
  const tw = Math.min(c.measureText(handle).width, 430 * u)
  c.restore()
  const s = h * 0.46
  const cr = h * 0.15
  const w = s + h * 1.02 + tw + h * 0.46
  const x = rightX - w
  const pts: Pt[] = [[x + s, y], [x + w - cr, y], [x + w, y + cr], [x + w, y + h], [x, y + h]]
  const rad = 6 * u

  c.save()
  c.beginPath()
  roundedPoly(c, pts, rad)
  c.fillStyle = 'rgba(8,6,2,0.97)'
  c.shadowColor = t.accent
  c.shadowBlur = 28 * u
  c.fill()
  c.restore()

  neon(f, (cc) => roundedPoly(cc, pts, rad), { lw: 3.6 * u, core: t.hi, glow: t.accent, power: 1.1 })
  neon(f, (cc) => roundedPoly(cc, shrink(pts, 7 * u), rad * 0.7), { lw: 1.6 * u, core: hexA(t.accent, 0.7), glow: t.accent, power: 0.3, hot: false })
  neon(f, (cc) => {
    cc.moveTo(x + s, y)
    cc.bezierCurveTo(x + s + 10 * u, y - 4 * u, x + s + 22 * u, yb, x + s + 46 * u, yb)
  }, { lw: 3.2 * u, core: t.hi, glow: t.accent, power: 1 })

  xLogo(c, x + s + h * 0.42, y + h / 2, h * 0.44, '#ffffff')
  c.save()
  c.fillStyle = '#ffffff'
  c.font = `700 ${h * 0.4}px 'Space Grotesk', 'DM Sans', sans-serif`
  c.textBaseline = 'middle'
  c.textAlign = 'left'
  c.fillText(handle, x + s + h * 0.82, y + h / 2 + h * 0.02, tw)
  c.restore()

  const cy = y + h * 0.58
  const bw = 128 * u
  const bh = 33 * u
  const bx = x - 42 * u - bw
  c.save()
  c.beginPath()
  roundedPoly(c, [[bx + 13 * u, cy - bh / 2], [bx + bw, cy - bh / 2], [bx + bw - 13 * u, cy + bh / 2], [bx, cy + bh / 2]], 4 * u)
  c.fillStyle = 'rgba(8,6,2,0.97)'
  c.fill()
  c.restore()
  neon(f, (cc) => roundedPoly(cc, [[bx + 13 * u, cy - bh / 2], [bx + bw, cy - bh / 2], [bx + bw - 13 * u, cy + bh / 2], [bx, cy + bh / 2]], 4 * u), {
    lw: 2.8 * u,
    core: hexA(t.hi, 0.95),
    glow: t.accent,
    power: 0.7,
  })
  stripes(f, bx + 24 * u, cy - bh / 2 + 7 * u, 3, 12 * u, bh - 14 * u, 9 * u, t.accent)

  const g1 = c.createLinearGradient(bx - 200 * u, 0, bx - 6 * u, 0)
  g1.addColorStop(0, hexA(t.accent, 0))
  g1.addColorStop(1, hexA(t.hi, 0.95))
  neon(f, (cc) => {
    cc.moveTo(bx - 200 * u, cy - 1 * u)
    cc.lineTo(bx - 6 * u, cy - 1 * u)
  }, { lw: 2.6 * u, core: g1, glow: t.accent, power: 0.6, hot: false })
  const g2 = c.createLinearGradient(bx - 130 * u, 0, bx - 2 * u, 0)
  g2.addColorStop(0, hexA(t.accent, 0))
  g2.addColorStop(1, hexA(t.accent, 0.7))
  neon(f, (cc) => {
    cc.moveTo(bx - 130 * u, cy - 12 * u)
    cc.lineTo(bx - 2 * u, cy - 12 * u)
  }, { lw: 1.8 * u, core: g2, glow: t.accent, power: 0.3, hot: false })
  return x
}
