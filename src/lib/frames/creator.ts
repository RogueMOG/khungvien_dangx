import {
  type Theme,
  badge,
  candles,
  circuit,
  darkBg,
  glowBorder,
  grid,
  handleTag,
  hazard,
  hexA,
  pixels,
  sparkle,
} from './creator-draw'
import { proRing, proSparkle, proTab, proTag } from './creator-pro'
import { type FrameCtx, type FrameDef, pad, rr, strokeRR, text } from './types'

export const THEMES: Theme[] = [
  { id: 'btc', name: 'Vàng BTC', accent: '#ffb21a', hi: '#ffe066', bg: '#07070a', pastel: '#ffe9a8', badge: 'btc' },
  { id: 'eth', name: 'Xanh ETH', accent: '#4ad7ff', hi: '#c4f3ff', bg: '#050a14', pastel: '#c9f1ff', badge: 'eth' },
  { id: 'pink', name: 'Hồng neon', accent: '#ff3ca8', hi: '#ffa6d8', bg: '#0e0610', pastel: '#ffd0ea', badge: 'star' },
  { id: 'pnl', name: 'Lục PnL', accent: '#2dff8a', hi: '#c1ffdc', bg: '#04100a', pastel: '#c9ffe0', badge: 'bolt' },
  { id: 'sol', name: 'Tím SOL', accent: '#a66bff', hi: '#dcc6ff', bg: '#0a0614', pastel: '#e2d3ff', badge: 'sol' },
  { id: 'fire', name: 'Đỏ lửa', accent: '#ff4b3e', hi: '#ffb0a8', bg: '#100605', pastel: '#ffd0cb', badge: 'flame' },
  { id: 'usdc', name: 'Xanh USDC', accent: '#3b82ff', hi: '#b3d0ff', bg: '#040a18', pastel: '#cfe0ff', badge: 'usdc' },
  { id: 'ice', name: 'Trắng băng', accent: '#dfeaff', hi: '#ffffff', bg: '#0a0d14', pastel: '#eef3fb', badge: 'crown' },
]

type Flavor = 'trader' | 'cyber' | 'arcade' | 'minimal' | 'hud' | 'sticker'

const FLAVORS: { id: Flavor; name: string }[] = [
  { id: 'trader', name: 'Trader' },
  { id: 'cyber', name: 'Cyber' },
  { id: 'arcade', name: 'Arcade' },
  { id: 'minimal', name: 'Neon gọn' },
  { id: 'hud', name: 'HUD Live' },
  { id: 'sticker', name: 'Sticker' },
]

function seedOf(t: Theme, fl: Flavor) {
  return (t.id + fl).split('').reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7)
}

function layoutFor(fl: Flavor) {
  return (W: number, H: number, u: number) => {
    if (fl === 'sticker') return pad(W, H, 100 * u, 84 * u, 124 * u, 84 * u, 18 * u)
    if (fl === 'hud') return pad(W, H, 112 * u, 84 * u, 112 * u, 84 * u, 8 * u)
    if (fl === 'trader') return pad(W, H, 128 * u, 84 * u, 134 * u, 84 * u, 24 * u)
    return pad(W, H, 128 * u, 84 * u, 124 * u, 84 * u, 24 * u)
  }
}

function brackets(f: FrameCtx, t: Theme) {
  const { c, W, H, u } = f
  const m = 34 * u
  const len = 70 * u
  c.save()
  c.strokeStyle = t.accent
  c.lineWidth = 6 * u
  c.shadowColor = t.accent
  c.shadowBlur = 14 * u
  c.beginPath()
  c.moveTo(m, m + len); c.lineTo(m, m); c.lineTo(m + len, m)
  c.moveTo(W - m - len, m); c.lineTo(W - m, m); c.lineTo(W - m, m + len)
  c.moveTo(W - m, H - m - len); c.lineTo(W - m, H - m); c.lineTo(W - m - len, H - m)
  c.moveTo(m + len, H - m); c.lineTo(m, H - m); c.lineTo(m, H - m - len)
  c.stroke()
  c.restore()
}

function stickerBack(f: FrameCtx, t: Theme) {
  const { c, W, H, u, rect } = f
  c.fillStyle = t.pastel
  c.fillRect(0, 0, W, H)
  c.fillStyle = 'rgba(17,17,17,0.12)'
  for (let y = 20 * u; y < H; y += 36 * u) for (let x = 20 * u; x < W; x += 36 * u) c.fillRect(x, y, 4 * u, 4 * u)
  c.fillStyle = '#111111'
  rr(c, rect.x + 14 * u, rect.y + 14 * u, rect.w, rect.h, rect.r)
  c.fill()
  strokeRR(f, 5 * u, '#111111', 10 * u, rect.r + 5 * u)
}

function stickerFront(f: FrameCtx, t: Theme) {
  const { c, W, u, rect } = f
  c.save()
  c.translate(rect.x + 50 * u, rect.y - 10 * u)
  c.rotate(-0.2)
  c.fillStyle = '#111111'
  c.beginPath()
  c.arc(10 * u, 10 * u, 70 * u, 0, Math.PI * 2)
  c.fill()
  badge(f, t, 0, 0, 70 * u, true)
  c.restore()
  handleTag(f, t, rect.x + rect.w, rect.y + rect.h + 26 * u, 72 * u, 'sticker')
  sparkle(c, W - 60 * u, 50 * u, 16 * u, '#111111')
}

function topTab(f: FrameCtx, t: Theme) {
  const { c, u, rect } = f
  const R = 74 * u
  const bx = rect.x + 52 * u
  const by = rect.y - 48 * u
  const ty = rect.y - 40 * u
  hazard(c, bx + R + 24 * u, ty - 12 * u, 4, 16 * u, 24 * u, t.accent)
  c.save()
  c.strokeStyle = t.hi
  c.lineWidth = 5 * u
  c.shadowColor = t.accent
  c.shadowBlur = 16 * u
  c.beginPath()
  c.moveTo(bx + R + 150 * u, ty)
  c.lineTo(bx + R + 400 * u, ty)
  c.lineTo(bx + R + 428 * u, rect.y - 22 * u)
  c.stroke()
  c.restore()
  badge(f, t, bx, by, R)
  sparkle(c, bx + R + 20 * u, by - 52 * u, 16 * u, t.hi)
  sparkle(c, bx + R + 64 * u, by - 14 * u, 26 * u, t.hi)
}

function hudFront(f: FrameCtx, t: Theme) {
  const { c, W, H, u, rect } = f
  if (f.caption) {
    text(f, f.caption, rect.x + rect.w, rect.y - 45 * u, 28 * u, t.hi, { align: 'right', font: "'JetBrains Mono', monospace", maxWidth: rect.w - 240 * u })
  }
  c.save()
  c.fillStyle = 'rgba(0,0,0,0.07)'
  for (let y = 0; y < H; y += 6 * u) c.fillRect(0, y, W, 2 * u)
  c.restore()
}

function build(t: Theme, fl: Flavor): FrameDef {
  const seed = seedOf(t, fl)
  return {
    id: `cr-${t.id}-${fl}`,
    name: `${FLAVORS.find((x) => x.id === fl)?.name} ${t.name}`,
    category: 'creator',
    layout: layoutFor(fl),
    back: (f) => {
      const { c, W, H, u } = f
      if (fl === 'sticker') {
        stickerBack(f, t)
        return
      }
      darkBg(f, t)
      if (fl === 'trader') {
        candles(f, t, seed, W * 0.5, W, 175 * u, 240 * u)
        pixels(f, t, seed + 1, 14 * u, H - 14 * u, 1, -1, 9, 8, 34 * u)
      } else if (fl === 'cyber') {
        grid(f, t, 48 * u, 0.16)
        circuit(f, t, 30 * u, 40 * u, 1, 1, seed)
        circuit(f, t, W - 30 * u, H - 40 * u, -1, -1, seed + 3)
      } else if (fl === 'arcade') {
        pixels(f, t, seed, W - 14 * u, 14 * u, -1, 1, 9, 6, 34 * u)
        pixels(f, t, seed + 1, 14 * u, H - 14 * u, 1, -1, 9, 6, 34 * u)
        for (let i = 0; i < 14; i++) {
          sparkle(c, (((i * 137) % 100) / 100) * W, (((i * 71 + 13) % 100) / 100) * H, (4 + (i % 3) * 3) * u, hexA(t.hi, 0.7))
        }
      } else if (fl === 'hud') {
        grid(f, t, 64 * u, 0.06)
        brackets(f, t)
      }
      if (fl === 'hud') strokeRR(f, 8 * u, hexA(t.accent, 0.7), 3 * u, 16 * u)
      else if (fl === 'trader') proRing(f, t)
      else glowBorder(f, t)
    },
    front: (f) => {
      const { u, rect } = f
      if (fl === 'sticker') {
        stickerFront(f, t)
        return
      }
      if (fl === 'trader') {
        const R = 70 * u
        const cx = rect.x + 54 * u
        const cy = rect.y - 48 * u
        proTab(f, t, cx, R)
        badge(f, t, cx, cy, R)
        proSparkle(f, t, cx + R + 6 * u, cy - 40 * u, 14 * u)
        proSparkle(f, t, cx + R + 42 * u, cy - 10 * u, 26 * u)
        proTag(f, t, rect.x + rect.w + 14 * u, 100 * u)
        return
      }
      if (fl === 'arcade') topTab(f, t)
      else if (fl === 'cyber' || fl === 'minimal') {
        badge(f, t, rect.x + 46 * u, rect.y - 46 * u, fl === 'cyber' ? 66 * u : 58 * u)
        sparkle(f.c, rect.x + 130 * u, rect.y - 84 * u, 16 * u, t.hi)
      } else hudFront(f, t)

      const bottomY = rect.y + rect.h
      const tagX = handleTag(f, t, rect.x + rect.w + 4 * u, bottomY + 28 * u, 74 * u)
      if (fl !== 'minimal') hazard(f.c, tagX - 190 * u, bottomY + 52 * u, 4, 16 * u, 24 * u, t.accent)
    },
  }
}

export const CREATOR_FRAMES: FrameDef[] = FLAVORS.flatMap((fl) => THEMES.map((t) => build(t, fl.id)))
