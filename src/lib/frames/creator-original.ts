import { THEMES } from './creator'
import { darkBg, hexA, pixels, rng } from './creator-draw'
import { proRing, proSparkle, proTab, proTag } from './creator-pro'
import { type FrameCtx, type FrameDef, drawCover, pad } from './types'

const t = THEMES[0]

/** 5x7 pixel "B" */
const B = ['11110', '10001', '10001', '11110', '10001', '10001', '11110']

/** Chunky 8-bit coin. With an avatar, the pixel rim stays and the avatar replaces the Bitcoin mark. */
function pixelCoin(f: FrameCtx, cx: number, cy: number, R: number) {
  const { c, u } = f
  const n = 22
  const cell = (R * 2) / n
  const x0 = cx - R
  const y0 = cy - R
  const half = n / 2
  const cells: { x: number; y: number; d: number; i: number; j: number }[] = []
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const d = Math.hypot(i + 0.5 - half, j + 0.5 - half)
      if (d <= half - 0.15) cells.push({ x: x0 + i * cell, y: y0 + j * cell, d, i, j })
    }
  }
  c.save()
  c.shadowColor = t.accent
  c.shadowBlur = 30 * u
  c.fillStyle = hexA(t.accent, 0.9)
  c.beginPath()
  c.arc(cx, cy, R * 0.86, 0, Math.PI * 2)
  c.fill()
  c.restore()
  c.fillStyle = 'rgba(0,0,0,0.45)'
  for (const k of cells) c.fillRect(k.x + cell * 0.9, k.y + cell * 0.9, cell + 0.5, cell + 0.5)
  const rimW = f.avatar ? 3.4 : 2
  for (const k of cells) {
    let col = '#ff9a0e'
    if (k.d > half - 1.1) col = '#8a3a00'
    else if (k.d > half - rimW) col = k.i + k.j < n - 2 ? '#ffd24d' : '#e0720a'
    else if (k.i + k.j < half * 0.9) col = '#ffb02e'
    c.fillStyle = col
    c.fillRect(k.x, k.y, cell + 0.5, cell + 0.5)
  }
  if (f.avatar) {
    c.save()
    c.beginPath()
    c.arc(cx, cy, (half - rimW) * cell, 0, Math.PI * 2)
    c.clip()
    drawCover(c, f.avatar, cx, cy, (half - rimW) * cell * 2)
    c.restore()
    return
  }
  const bp = cell * 1.55
  const ox = cx - (5 * bp) / 2
  const oy = cy - (7 * bp) / 2
  const pixelsOf = (dx: number, dy: number, col: string) => {
    c.fillStyle = col
    B.forEach((row, ry) => {
      for (let rx = 0; rx < 5; rx++) if (row[rx] === '1') c.fillRect(ox + rx * bp + dx, oy + ry * bp + dy, bp + 0.5, bp + 0.5)
    })
    for (const rx of [1, 3]) {
      c.fillRect(ox + rx * bp + dx, oy - bp * 1.5 + dy, bp * 0.8, bp * 1.1)
      c.fillRect(ox + rx * bp + dx, oy + 7 * bp + bp * 0.4 + dy, bp * 0.8, bp * 1.1)
    }
  }
  pixelsOf(cell * 0.45, cell * 0.45, '#7a3200')
  pixelsOf(0, 0, '#ffffff')
}

/** Bold candlesticks fading in from the left, tucked in the top-right corner. */
function refCandles(f: FrameCtx, x0: number, x1: number, top: number, bottom: number) {
  const { c, u } = f
  const r = rng(4711)
  const n = 14
  const step = (x1 - x0) / n
  for (let i = 0; i < n; i++) {
    const body = (24 + r() * 46) * u
    const mid = top + (bottom - top) * (0.25 + r() * 0.55)
    const wick = body / 2 + (8 + r() * 14) * u
    const col = i % 3 === 1 ? '#7a6f60' : i % 4 === 3 ? '#e3a63a' : '#c98322'
    c.save()
    c.globalAlpha = 0.28 + 0.72 * Math.pow(i / (n - 1), 1.1)
    c.strokeStyle = col
    c.fillStyle = col
    c.lineWidth = 3 * u
    const cx = x0 + i * step + step / 2
    c.beginPath()
    c.moveTo(cx, mid - wick)
    c.lineTo(cx, mid + wick)
    c.stroke()
    c.fillRect(cx - step * 0.3, mid - body / 2, step * 0.6, body)
    c.restore()
  }
}

/** Frame built to match the user's reference: orange neon border, pixel coin, hazard tab, candles, pixel mosaic, handle tag. */
export const ORIGINAL: FrameDef = {
  id: 'sample-btc-trader',
  name: 'Mẫu của bạn (Trader BTC)',
  category: 'sample',
  layout: (W, H, u) => pad(W, H, 128 * u, 92 * u, 130 * u, 92 * u, 30 * u),
  back: (f) => {
    const { W, H, u, rect } = f
    darkBg(f, t)
    refCandles(f, W * 0.7, W - 22 * u, 0, rect.y - 8 * u)
    pixels(f, t, 4712, 0, H, 1, -1, 4, 8, 30 * u)
    proRing(f, t)
  },
  front: (f) => {
    const { u, rect } = f
    const R = 70 * u
    const cx = rect.x + 54 * u
    const cy = rect.y - 48 * u
    proTab(f, t, cx, R)
    pixelCoin(f, cx, cy, R)
    proSparkle(f, t, cx + R + 6 * u, cy - 40 * u, 14 * u)
    proSparkle(f, t, cx + R + 42 * u, cy - 10 * u, 26 * u)
    proTag(f, t, rect.x + rect.w + 14 * u, 100 * u)
  },
}
