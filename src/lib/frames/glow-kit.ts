import { handleOf, label, measure, rand, seedOf } from './art-kit'
import { type FrameCtx, type FrameDef, drawCover, rr } from './types'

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

/** Small pixel-art avatar derived from the handle. */
export function pixelAvatar(f: FrameCtx, cx: number, cy: number, size: number, g: Glow, dark = true) {
  if (!f.avatar) return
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
  if (f.avatar) drawCover(c, f.avatar, cx, cy, size)
  else for (let y = 0; y < n; y++) {
    for (let x = 0; x < 4; x++) {
      if (r() < 0.5) continue
      c.fillStyle = r() < 0.2 ? '#ffffff' : col
      c.fillRect(x0 + pad + x * cell, y0 + pad + y * cell, cell - 1, cell - 1)
      c.fillRect(x0 + pad + (n - 1 - x) * cell, y0 + pad + y * cell, cell - 1, cell - 1)
    }
  }
  c.restore()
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

/** Avatar tile: the user's avatar, or a soft gradient with the handle's initial. */
export function avatarTile(f: FrameCtx, cx: number, cy: number, size: number, g: Glow, round = false) {
  const { c, u } = f
  const x0 = cx - size / 2
  const y0 = cy - size / 2
  const rad = round ? size / 2 : size * 0.28
  c.save()
  rr(c, x0, y0, size, size, rad)
  c.clip()
  if (f.avatar) {
    drawCover(c, f.avatar, cx, cy, size)
  } else {
    const gr = c.createLinearGradient(x0, y0, x0 + size, y0 + size)
    gr.addColorStop(0, g.g[0])
    gr.addColorStop(1, g.g[2])
    c.fillStyle = gr
    c.fillRect(x0, y0, size, size)
    label(f, (handleOf(f).replace('@', '')[0] ?? 'F').toUpperCase(), cx, cy + size * 0.04, size * 0.56, '#10131c', { align: 'center' })
  }
  c.restore()
  c.save()
  c.strokeStyle = 'rgba(255,255,255,0.35)'
  c.lineWidth = 2 * u
  rr(c, x0, y0, size, size, rad)
  c.stroke()
  c.restore()
}

export function verified(c: CanvasRenderingContext2D, x: number, y: number, r: number, color = '#ffcf33') {
  c.save()
  c.fillStyle = color
  c.beginPath()
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8
    const rad = i % 2 ? r * 0.82 : r
    c.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad)
  }
  c.closePath()
  c.fill()
  c.strokeStyle = '#10131c'
  c.lineWidth = r * 0.28
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.beginPath()
  c.moveTo(x - r * 0.42, y + r * 0.02)
  c.lineTo(x - r * 0.1, y + r * 0.36)
  c.lineTo(x + r * 0.45, y - r * 0.3)
  c.stroke()
  c.restore()
}

/** Avatar + name row, left aligned at x, vertically centred on y. */
export function authorRow(f: FrameCtx, g: Glow, x: number, y: number, size: number, ink: string) {
  const { c, u, rect } = f
  const name = handleOf(f)
  const fs = size * 0.58
  const tw = Math.min(measure(f, name, fs), rect.w * 0.6)
  avatarTile(f, x + size / 2, y, size, g)
  label(f, name, x + size + 14 * u, y, fs, ink, { weight: 700, max: tw })
  verified(c, x + size + 14 * u + tw + 20 * u, y, size * 0.2)
}

/** Header above the photo, as on the reference card. */
export function topbar(f: FrameCtx, g: Glow, _dark: boolean, ink: string) {
  const { u, rect } = f
  authorRow(f, g, rect.x + 4 * u, rect.y - 74 * u, 56 * u, ink)
}

/** Pill with avatar + name that sits on top of the photo. */
export function authorChip(f: FrameCtx, g: Glow, x: number, y: number, mode: 'glass' | 'white' | 'neon') {
  const { c, u } = f
  const name = handleOf(f)
  const h = 66 * u
  const size = 50 * u
  const fs = 29 * u
  const tw = Math.min(measure(f, name, fs), f.rect.w * 0.5)
  const w = 8 * u + size + 14 * u + tw + 12 * u + 26 * u + 16 * u
  c.save()
  rr(c, x, y, w, h, h / 2)
  if (mode === 'white') {
    c.shadowColor = 'rgba(0,0,0,0.35)'
    c.shadowBlur = 20 * u
    c.fillStyle = 'rgba(255,255,255,0.94)'
  } else {
    c.fillStyle = mode === 'glass' ? 'rgba(10,12,20,0.55)' : 'rgba(8,10,18,0.82)'
  }
  c.fill()
  c.shadowBlur = 0
  if (mode === 'neon') {
    c.strokeStyle = gradAcross(f, g, x, y, x + w, y + h)
    c.lineWidth = 3 * u
    c.shadowColor = g.g[1]
    c.shadowBlur = 16 * u
  } else {
    c.strokeStyle = mode === 'glass' ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.08)'
    c.lineWidth = 2 * u
  }
  c.stroke()
  c.restore()
  avatarTile(f, x + 8 * u + size / 2, y + h / 2, size, g, true)
  label(f, name, x + 8 * u + size + 14 * u, y + h / 2, fs, mode === 'white' ? '#171a24' : '#ffffff', { weight: 700, max: tw })
  verified(c, x + 8 * u + size + 14 * u + tw + 20 * u, y + h / 2, 12 * u)
}

/** Shifts the photo down and shortens the bottom margin to make room for the header row. */
export function withHeader(fr: FrameDef): FrameDef {
  return {
    ...fr,
    layout: (W, H, u) => {
      const r = fr.layout(W, H, u)
      return { ...r, y: r.y + 60 * u, h: r.h - 6 * u }
    },
  }
}
