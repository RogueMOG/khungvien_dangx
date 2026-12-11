import { type FrameCtx, type FrameDef, drawCover, rr } from './types'

export type BadgeKind = 'btc' | 'eth' | 'usdc' | 'sol' | 'star' | 'bolt' | 'flame' | 'crown'

export interface Theme {
  id: string
  name: string
  accent: string
  hi: string
  bg: string
  pastel: string
  badge: BadgeKind
}

export function rng(seed: number) {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

export function hexA(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}

export function darkBg(f: FrameCtx, t: Theme) {
  const { c, W, H } = f
  c.fillStyle = t.bg
  c.fillRect(0, 0, W, H)
  const g = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.75)
  g.addColorStop(0, hexA(t.accent, 0.07))
  g.addColorStop(0.6, hexA(t.accent, 0.02))
  g.addColorStop(1, 'rgba(0,0,0,0.6)')
  c.fillStyle = g
  c.fillRect(0, 0, W, H)
}

export function sparkle(c: CanvasRenderingContext2D, x: number, y: number, s: number, color: string) {
  c.save()
  c.fillStyle = color
  c.shadowColor = color
  c.shadowBlur = s * 0.9
  c.beginPath()
  c.moveTo(x, y - s)
  c.quadraticCurveTo(x, y, x + s, y)
  c.quadraticCurveTo(x, y, x, y + s)
  c.quadraticCurveTo(x, y, x - s, y)
  c.quadraticCurveTo(x, y, x, y - s)
  c.fill()
  c.restore()
}

export function hazard(c: CanvasRenderingContext2D, x: number, y: number, n: number, w: number, h: number, color: string) {
  c.save()
  c.fillStyle = color
  c.shadowColor = color
  c.shadowBlur = h * 0.6
  const slant = h * 0.55
  for (let i = 0; i < n; i++) {
    const x0 = x + i * (w + w * 0.55)
    c.beginPath()
    c.moveTo(x0 + slant, y)
    c.lineTo(x0 + slant + w, y)
    c.lineTo(x0 + w, y + h)
    c.lineTo(x0, y + h)
    c.closePath()
    c.fill()
  }
  c.restore()
}

export function candles(f: FrameCtx, t: Theme, seed: number, x0: number, x1: number, base: number, maxH: number) {
  const { c, u } = f
  const r = rng(seed)
  const n = 20
  const step = (x1 - x0) / n
  let level = 0.2
  for (let i = 0; i < n; i++) {
    const up = r() > 0.38
    const move = (up ? 1 : -1) * (0.04 + r() * 0.1)
    const open = level
    level = Math.min(0.95, Math.max(0.1, level + move + 0.012))
    const close = level
    const hi = Math.max(open, close) + r() * 0.07
    const lo = Math.min(open, close) - r() * 0.07
    const fade = Math.pow(i / n, 1.1)
    const col = up ? t.accent : '#9aa3b2'
    c.save()
    c.globalAlpha = 0.2 + 0.7 * fade
    c.strokeStyle = col
    c.fillStyle = col
    c.lineWidth = 2.5 * u
    const cx = x0 + i * step + step / 2
    c.beginPath()
    c.moveTo(cx, base - hi * maxH)
    c.lineTo(cx, base - lo * maxH)
    c.stroke()
    const top = base - Math.max(open, close) * maxH
    c.fillRect(cx - step * 0.32, top, step * 0.64, Math.max(4 * u, Math.abs(close - open) * maxH))
    c.restore()
  }
}

export function pixels(f: FrameCtx, t: Theme, seed: number, cornerX: number, cornerY: number, dx: 1 | -1, dy: 1 | -1, cols: number, rows: number, size: number) {
  const { c } = f
  const r = rng(seed)
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const dist = (i / cols + j / rows) / 2
      if (r() > 0.92 - dist * 0.75) continue
      c.fillStyle = hexA(r() > 0.5 ? t.accent : t.hi, (0.12 + r() * 0.55) * (1 - dist))
      c.fillRect(cornerX + dx * i * size - (dx < 0 ? size : 0), cornerY + dy * j * size - (dy < 0 ? size : 0), size - 2, size - 2)
    }
  }
}

export function grid(f: FrameCtx, t: Theme, step: number, alpha: number) {
  const { c, W, H, u } = f
  c.save()
  c.strokeStyle = hexA(t.accent, alpha)
  c.lineWidth = 1.5 * u
  c.beginPath()
  for (let x = 0; x < W; x += step) {
    c.moveTo(x, 0)
    c.lineTo(x, H)
  }
  for (let y = 0; y < H; y += step) {
    c.moveTo(0, y)
    c.lineTo(W, y)
  }
  c.stroke()
  c.restore()
}

export function circuit(f: FrameCtx, t: Theme, sx: number, sy: number, dx: 1 | -1, dy: 1 | -1, seed: number) {
  const { c, u } = f
  const r = rng(seed)
  c.save()
  c.strokeStyle = hexA(t.accent, 0.85)
  c.fillStyle = hexA(t.hi, 0.95)
  c.lineWidth = 3.5 * u
  c.shadowColor = t.accent
  c.shadowBlur = 8 * u
  for (let k = 0; k < 4; k++) {
    const x = sx + dx * k * 22 * u
    const l1 = (40 + r() * 70) * u
    const l2 = (30 + r() * 50) * u
    const l3 = (30 + r() * 80) * u
    c.beginPath()
    c.moveTo(x, sy)
    c.lineTo(x, sy + dy * l1)
    c.lineTo(x + dx * l2, sy + dy * (l1 + l2))
    c.lineTo(x + dx * l2, sy + dy * (l1 + l2 + l3))
    c.stroke()
    c.beginPath()
    c.arc(x + dx * l2, sy + dy * (l1 + l2 + l3), 5 * u, 0, Math.PI * 2)
    c.fill()
  }
  c.restore()
}

export function glowBorder(f: FrameCtx, t: Theme, shape?: FrameDef['shape']) {
  const { c, rect, u } = f
  const stroke = (inflate: number, color: string, lw: number, blur: number) => {
    c.save()
    c.strokeStyle = color
    c.lineWidth = lw
    c.shadowColor = t.accent
    c.shadowBlur = blur
    if (shape) {
      c.beginPath()
      shape(c, rect, inflate, u)
    } else {
      rr(c, rect.x - inflate, rect.y - inflate, rect.w + inflate * 2, rect.h + inflate * 2, rect.r + inflate)
    }
    c.stroke()
    c.restore()
  }
  stroke(22 * u, hexA(t.accent, 0.85), 3 * u, 30 * u)
  stroke(22 * u, hexA(t.accent, 0.85), 3 * u, 12 * u)
  stroke(10 * u, t.hi, 6 * u, 20 * u)
}

/* Badge coin and its glyph */
function glyph(c: CanvasRenderingContext2D, kind: BadgeKind, cx: number, cy: number, R: number, ink: string, stroke: string) {
  c.save()
  c.fillStyle = ink
  c.strokeStyle = stroke
  c.lineWidth = R * 0.09
  c.lineJoin = 'round'
  const poly = (pts: [number, number][]) => {
    c.beginPath()
    pts.forEach(([x, y], i) => (i ? c.lineTo(cx + x * R, cy + y * R) : c.moveTo(cx + x * R, cy + y * R)))
    c.closePath()
    c.stroke()
    c.fill()
  }
  const text = (s: string) => {
    c.font = `700 ${R * 1.25}px 'Space Grotesk', 'DM Sans', sans-serif`
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.strokeText(s, cx, cy + R * 0.05)
    c.fillText(s, cx, cy + R * 0.05)
  }
  switch (kind) {
    case 'btc':
      text('B')
      c.fillRect(cx - R * 0.17, cy - R * 0.78, R * 0.1, R * 0.22)
      c.fillRect(cx + R * 0.07, cy - R * 0.78, R * 0.1, R * 0.22)
      c.fillRect(cx - R * 0.17, cy + R * 0.58, R * 0.1, R * 0.22)
      c.fillRect(cx + R * 0.07, cy + R * 0.58, R * 0.1, R * 0.22)
      break
    case 'usdc':
      text('$')
      break
    case 'eth':
      poly([[0, -0.68], [0.4, 0.02], [0, 0.22], [-0.4, 0.02]])
      poly([[-0.4, 0.2], [0, 0.4], [0.4, 0.2], [0, 0.72]])
      break
    case 'sol':
      for (let i = -1; i <= 1; i++) {
        const y = i * 0.3
        const s = i % 2 === 0 ? 0.16 : -0.16
        poly([[-0.5 + s, y - 0.1], [0.5 + s, y - 0.1], [0.5 - s, y + 0.1], [-0.5 - s, y + 0.1]])
      }
      break
    case 'bolt':
      poly([[0.14, -0.7], [-0.34, 0.08], [-0.02, 0.08], [-0.14, 0.7], [0.34, -0.12], [0.02, -0.12]])
      break
    case 'crown':
      poly([[-0.55, 0.38], [-0.55, -0.32], [-0.24, 0], [0, -0.5], [0.24, 0], [0.55, -0.32], [0.55, 0.38]])
      break
    case 'flame':
      c.beginPath()
      c.moveTo(cx + R * 0.05, cy - R * 0.72)
      c.bezierCurveTo(cx + R * 0.15, cy - R * 0.3, cx + R * 0.55, cy - R * 0.1, cx + R * 0.42, cy + R * 0.32)
      c.bezierCurveTo(cx + R * 0.3, cy + R * 0.7, cx - R * 0.3, cy + R * 0.7, cx - R * 0.42, cy + R * 0.32)
      c.bezierCurveTo(cx - R * 0.5, cy + R * 0.05, cx - R * 0.2, cy - R * 0.1, cx - R * 0.12, cy - R * 0.4)
      c.bezierCurveTo(cx - R * 0.05, cy - R * 0.2, cx + R * 0.02, cy - R * 0.45, cx + R * 0.05, cy - R * 0.72)
      c.closePath()
      c.stroke()
      c.fill()
      break
    case 'star': {
      const pts: [number, number][] = []
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5
        const rad = i % 2 ? 0.34 : 0.72
        pts.push([Math.cos(a) * rad, Math.sin(a) * rad])
      }
      poly(pts)
      break
    }
  }
  c.restore()
}

export function badge(f: FrameCtx, t: Theme, cx: number, cy: number, R: number, flat = false) {
  const { c, u } = f
  c.save()
  if (!flat) {
    c.shadowColor = t.accent
    c.shadowBlur = 28 * u
  }
  const g = c.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R)
  g.addColorStop(0, t.hi)
  g.addColorStop(1, t.accent)
  c.fillStyle = flat ? t.accent : g
  c.beginPath()
  c.arc(cx, cy, R, 0, Math.PI * 2)
  c.fill()
  c.shadowBlur = 0
  c.lineWidth = R * (flat ? 0.12 : 0.09)
  c.strokeStyle = flat ? '#111111' : 'rgba(40,18,0,0.75)'
  c.stroke()
  c.lineWidth = R * 0.07
  c.strokeStyle = flat ? 'rgba(0,0,0,0.25)' : 'rgba(255,255,255,0.35)'
  c.beginPath()
  c.arc(cx, cy, R * 0.8, 0, Math.PI * 2)
  c.stroke()
  if (f.avatar) {
    c.save()
    c.beginPath()
    c.arc(cx, cy, R * 0.8, 0, Math.PI * 2)
    c.clip()
    drawCover(c, f.avatar, cx, cy, R * 1.6)
    c.restore()
    c.lineWidth = R * 0.07
    c.strokeStyle = flat ? '#111111' : 'rgba(255,255,255,0.6)'
    c.beginPath()
    c.arc(cx, cy, R * 0.8, 0, Math.PI * 2)
    c.stroke()
  } else {
    glyph(c, t.badge, cx, cy, R * 0.85, '#ffffff', flat ? '#111111' : 'rgba(40,18,0,0.85)')
  }
  c.restore()
}

export function xLogo(c: CanvasRenderingContext2D, cx: number, cy: number, s: number, color: string) {
  c.save()
  c.strokeStyle = color
  c.lineCap = 'butt'
  c.lineWidth = s * 0.2
  c.beginPath()
  c.moveTo(cx - s * 0.46, cy - s * 0.5)
  c.lineTo(cx + s * 0.46, cy + s * 0.5)
  c.stroke()
  c.lineWidth = s * 0.08
  c.beginPath()
  c.moveTo(cx + s * 0.46, cy - s * 0.5)
  c.lineTo(cx - s * 0.46, cy + s * 0.5)
  c.stroke()
  c.restore()
}

/** Chamfered handle tag anchored to the right edge. Returns its left x. */
export function handleTag(f: FrameCtx, t: Theme, rightX: number, y: number, h: number, mode: 'neon' | 'sticker' = 'neon', maxText?: number) {
  const { c, u } = f
  const handle = f.handle || '@yourhandle'
  c.save()
  c.font = `700 ${h * 0.46}px 'Space Grotesk', 'DM Sans', sans-serif`
  const tw = Math.min(c.measureText(handle).width, maxText ?? 420 * u)
  const w = h * 1.35 + tw + h * 0.45
  const x = rightX - w
  if (mode === 'neon') {
    const ch = h * 0.3
    c.beginPath()
    c.moveTo(x + ch, y)
    c.lineTo(x + w - ch, y)
    c.lineTo(x + w, y + ch)
    c.lineTo(x + w, y + h - ch)
    c.lineTo(x + w - ch, y + h)
    c.lineTo(x + ch, y + h)
    c.lineTo(x, y + h - ch)
    c.lineTo(x, y + ch)
    c.closePath()
    c.fillStyle = 'rgba(4,4,6,0.92)'
    c.shadowColor = t.accent
    c.shadowBlur = 18 * u
    c.fill()
    c.strokeStyle = t.accent
    c.lineWidth = 3 * u
    c.stroke()
    c.shadowBlur = 0
    xLogo(c, x + h * 0.7, y + h / 2, h * 0.42, '#ffffff')
    c.fillStyle = '#ffffff'
  } else {
    c.fillStyle = '#111111'
    rr(c, x + 8 * u, y + 8 * u, w, h, h / 2)
    c.fill()
    c.fillStyle = '#ffffff'
    rr(c, x, y, w, h, h / 2)
    c.fill()
    c.strokeStyle = '#111111'
    c.lineWidth = 4 * u
    c.stroke()
    xLogo(c, x + h * 0.72, y + h / 2, h * 0.42, '#111111')
    c.fillStyle = '#111111'
  }
  c.font = `700 ${h * 0.46}px 'Space Grotesk', 'DM Sans', sans-serif`
  c.textBaseline = 'middle'
  c.textAlign = 'left'
  c.fillText(handle, x + h * 1.15, y + h / 2 + h * 0.02, tw)
  c.restore()
  return x
}
