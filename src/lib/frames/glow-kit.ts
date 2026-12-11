import { alpha, handleOf, label, rand, seedOf } from './art-kit'
import { type FrameCtx, rr } from './types'

export interface Glow {
  id: string
  name: string
  /** three gradient stops, left to right */
  g: [string, string, string]
  bg: string
  light: string
  ink: string
}

export const GLOWS: Glow[] = [
  { id: 'aurora', name: 'Cực quang', g: ['#b8a4ff', '#ff9ad5', '#8fe3ff'], bg: '#090d18', light: '#f6f4fb', ink: '#4a4560' },
  { id: 'peach', name: 'Đào vàng', g: ['#ff9a8b', '#ffd1a3', '#ff8fc7'], bg: '#130d10', light: '#fff5ef', ink: '#6a4a46' },
  { id: 'mint', name: 'Bạc hà', g: ['#7ef0c4', '#8fd3ff', '#c8a8ff'], bg: '#07110f', light: '#f0faf6', ink: '#355a4e' },
  { id: 'sky', name: 'Trời xanh', g: ['#7cb7ff', '#9be8ff', '#e2eaff'], bg: '#070d18', light: '#eff5fd', ink: '#3b5470' },
  { id: 'rose', name: 'Hồng tím', g: ['#ff8fc7', '#d79bff', '#ffc2e2'], bg: '#120912', light: '#fdf1f7', ink: '#6a3e58' },
]

export function pick(...ids: string[]): Glow[] {
  return ids.map((id) => GLOWS.find((g) => g.id === id)).filter((g): g is Glow => Boolean(g))
}

export function gradAcross(f: FrameCtx, g: Glow, x0: number, y0: number, x1: number, y1: number) {
  const gr = f.c.createLinearGradient(x0, y0, x1, y1)
  gr.addColorStop(0, g.g[0])
  gr.addColorStop(0.5, g.g[1])
  gr.addColorStop(1, g.g[2])
  return gr
}

/** Soft glowing gradient outline around the photo. */
export function glowRing(f: FrameCtx, g: Glow, inflate: number, lw: number, opts: { blur?: number; bloom?: number; white?: boolean; radius?: number } = {}) {
  const { c, rect, u } = f
  const grad = gradAcross(f, g, rect.x, rect.y, rect.x + rect.w, rect.y + rect.h)
  const radius = (opts.radius ?? rect.r) + inflate
  const path = (i: number) => rr(c, rect.x - i, rect.y - i, rect.w + i * 2, rect.h + i * 2, radius + (i - inflate))
  c.save()
  c.strokeStyle = grad
  c.shadowColor = g.g[1]
  c.globalAlpha = opts.bloom ?? 1
  c.lineWidth = lw * 1.4
  c.shadowBlur = (opts.blur ?? 36) * u
  path(inflate)
  c.stroke()
  c.restore()
  c.save()
  c.strokeStyle = grad
  c.lineWidth = lw
  c.shadowColor = g.g[0]
  c.shadowBlur = (opts.blur ?? 36) * 0.35 * u
  path(inflate)
  c.stroke()
  c.restore()
  if (opts.white !== false) {
    c.save()
    c.strokeStyle = 'rgba(255,255,255,0.6)'
    c.lineWidth = 2.5 * u
    path(inflate - lw * 0.3)
    c.stroke()
    c.restore()
  }
}

/** Very faint repeated handle across the background. */
export function watermark(f: FrameCtx, color: string, a: number) {
  const { c, W, H, u } = f
  const text = handleOf(f).replace('@', '')
  c.save()
  c.translate(W / 2, H / 2)
  c.rotate(-0.38)
  c.fillStyle = alpha(color, a)
  c.font = `700 ${36 * u}px 'Space Grotesk', 'DM Sans', sans-serif`
  c.textBaseline = 'middle'
  const stepX = Math.max(260 * u, c.measureText(text).width + 120 * u)
  const stepY = 130 * u
  for (let y = -H, row = 0; y < H; y += stepY, row++) {
    for (let x = -W + (row % 2) * (stepX / 2); x < W; x += stepX) c.fillText(text, x, y)
  }
  c.restore()
}

/** Small pixel-art avatar derived from the handle. */
export function pixelAvatar(f: FrameCtx, cx: number, cy: number, size: number, g: Glow, dark = true) {
  const { c, u } = f
  const r = rand(seedOf(handleOf(f)))
  const n = 7
  const pad = size * 0.12
  const cell = (size - pad * 2) / n
  const x0 = cx - size / 2
  const y0 = cy - size / 2
  c.save()
  rr(c, x0, y0, size, size, size * 0.22)
  c.fillStyle = dark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.9)'
  c.fill()
  c.strokeStyle = g.g[1]
  c.lineWidth = 3 * u
  c.stroke()
  rr(c, x0, y0, size, size, size * 0.22)
  c.clip()
  const col = [g.g[0], g.g[1], g.g[2]][Math.floor(r() * 3)]
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < 4; x++) {
      if (r() < 0.5) continue
      c.fillStyle = r() < 0.2 ? '#ffffff' : col
      c.fillRect(x0 + pad + x * cell, y0 + pad + y * cell, cell - 1, cell - 1)
      c.fillRect(x0 + pad + (n - 1 - x) * cell, y0 + pad + y * cell, cell - 1, cell - 1)
    }
  }
  c.restore()
}

export function credit(f: FrameCtx, xRight: number, y: number, color: string, size = 24) {
  label(f, `X : ${handleOf(f)}`, xRight, y, size * f.u, color, { align: 'right', weight: 500, max: f.rect.w * 0.5 })
}

/** Avatar bottom-left, "X : @handle" bottom-right. */
export function footer(f: FrameCtx, g: Glow, dark: boolean, color: string) {
  const { u, rect } = f
  const y = rect.y + rect.h + 62 * u
  pixelAvatar(f, rect.x + 34 * u, y, 62 * u, g, dark)
  credit(f, rect.x + rect.w, y, color)
}

export function sparkle4(c: CanvasRenderingContext2D, x: number, y: number, s: number, color: string) {
  c.save()
  c.fillStyle = color
  c.shadowColor = color
  c.shadowBlur = s
  c.beginPath()
  c.moveTo(x, y - s)
  c.quadraticCurveTo(x, y, x + s, y)
  c.quadraticCurveTo(x, y, x, y + s)
  c.quadraticCurveTo(x, y, x - s, y)
  c.quadraticCurveTo(x, y, x, y - s)
  c.fill()
  c.restore()
}
