import { THEMES } from './creator'
import { type Theme, badge, candles, darkBg, glowBorder, grid, handleTag, hazard, hexA, pixels, rng, sparkle, xLogo } from './creator-draw'
import { type FrameCtx, type FrameDef, type Rect, pad, rr, text, tilted } from './types'

type Layout = 'split' | 'header' | 'marquee' | 'tilt' | 'sidebar' | 'cut'

const LAYOUT_NAMES: Record<Layout, string> = {
  split: 'Bảng điều khiển',
  header: 'Tiêu đề',
  marquee: 'Dải cảnh báo',
  tilt: 'Nghiêng',
  sidebar: 'Thanh dọc',
  cut: 'Cắt góc',
}

const PICK = ['btc', 'eth', 'pink', 'pnl']
const DISPLAY = "'Space Grotesk', 'DM Sans', sans-serif"

function seedOf(t: Theme, l: Layout) {
  return (t.id + l).split('').reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 11)
}

function neonCard(f: FrameCtx, r: Rect, t: Theme) {
  const { c, u } = f
  c.save()
  rr(c, r.x, r.y, r.w, r.h, r.r)
  c.fillStyle = 'rgba(0,0,0,0.55)'
  c.fill()
  c.shadowColor = t.accent
  c.shadowBlur = 22 * u
  c.strokeStyle = hexA(t.accent, 0.9)
  c.lineWidth = 3 * u
  c.stroke()
  c.restore()
}

/* ---------- split: photo + side dashboard panel ---------- */
function splitGeom(W: number, H: number, u: number) {
  const wide = W / H >= 1.25
  if (wide) {
    const panelW = Math.max(300 * u, W * 0.24)
    const photo: Rect = { x: 70 * u, y: 100 * u, w: W - 140 * u - 60 * u - panelW, h: H - 200 * u, r: 22 * u }
    return { wide, photo, panel: { x: photo.x + photo.w + 60 * u, y: photo.y, w: panelW, h: photo.h, r: 22 * u } }
  }
  const panelH = 250 * u
  const photo: Rect = { x: 70 * u, y: 100 * u, w: W - 140 * u, h: H - 100 * u - 70 * u - 60 * u - panelH, r: 22 * u }
  return { wide, photo, panel: { x: 70 * u, y: photo.y + photo.h + 60 * u, w: photo.w, h: panelH, r: 22 * u } }
}

function splitBack(f: FrameCtx, t: Theme, seed: number) {
  const { W, H, u } = f
  const { panel, wide } = splitGeom(W, H, u)
  darkBg(f, t)
  grid(f, t, 64 * u, 0.05)
  glowBorder(f, t)
  neonCard(f, panel, t)
  const R = 54 * u
  const r = rng(seed)
  if (wide) {
    const base = panel.y + panel.h * 0.64
    candles(f, t, seed, panel.x + 22 * u, panel.x + panel.w - 22 * u, base, panel.h * 0.4)
    for (let i = 0; i < 3; i++) {
      const y = base + 34 * u + i * 30 * u
      f.c.fillStyle = hexA(t.accent, 0.18)
      f.c.fillRect(panel.x + 28 * u, y, panel.w - 56 * u, 11 * u)
      f.c.fillStyle = hexA(i === 0 ? t.hi : t.accent, 0.9)
      f.c.fillRect(panel.x + 28 * u, y, (panel.w - 56 * u) * (0.35 + r() * 0.55), 11 * u)
    }
  } else {
    candles(f, t, seed, panel.x + R * 2 + 60 * u, panel.x + panel.w - 30 * u, panel.y + panel.h - 30 * u, panel.h * 0.5)
  }
}

function splitFront(f: FrameCtx, t: Theme) {
  const { W, H, u } = f
  const { panel, wide } = splitGeom(W, H, u)
  if (wide) {
    const R = Math.min(62 * u, panel.w * 0.16)
    badge(f, t, panel.x + panel.w / 2, panel.y + 40 * u + R, R)
    sparkle(f.c, panel.x + panel.w / 2 + R + 18 * u, panel.y + 34 * u, 14 * u, t.hi)
    handleTag(f, t, panel.x + panel.w - 16 * u, panel.y + panel.h - 16 * u - 62 * u, 62 * u, 'neon', panel.w - 160 * u)
  } else {
    const R = 54 * u
    badge(f, t, panel.x + 40 * u + R, panel.y + panel.h / 2, R)
    sparkle(f.c, panel.x + 40 * u + R * 2, panel.y + 40 * u, 14 * u, t.hi)
    handleTag(f, t, panel.x + panel.w - 16 * u, panel.y + panel.h - 16 * u - 62 * u, 62 * u, 'neon', panel.w * 0.4)
  }
}

/* ---------- header: headline bar above the photo ---------- */
function headerBack(f: FrameCtx, t: Theme, seed: number) {
  const { c, W, u } = f
  darkBg(f, t)
  candles(f, t, seed, W * 0.45, W, 160 * u, 130 * u)
  glowBorder(f, t)
  c.save()
  c.strokeStyle = t.hi
  c.lineWidth = 3 * u
  c.shadowColor = t.accent
  c.shadowBlur = 12 * u
  c.beginPath()
  c.moveTo(84 * u, 150 * u)
  c.lineTo(W - 84 * u - 40 * u, 150 * u)
  c.lineTo(W - 84 * u, 128 * u)
  c.stroke()
  c.restore()
}

function headerFront(f: FrameCtx, t: Theme) {
  const { c, W, u, rect } = f
  badge(f, t, 150 * u, 84 * u, 56 * u)
  const title = (f.caption || 'NEW POST').toUpperCase()
  text(f, title, 236 * u, 84 * u, 62 * u, '#ffffff', { font: DISPLAY, weight: 700, maxWidth: W - 236 * u - 360 * u })
  hazard(c, W - 84 * u - 150 * u, 72 * u, 4, 14 * u, 22 * u, t.accent)
  sparkle(c, W - 100 * u, 40 * u, 14 * u, t.hi)
  handleTag(f, t, rect.x + rect.w + 4 * u, rect.y + rect.h + 28 * u, 62 * u)
}

/* ---------- marquee: caution tape with the handle repeating ---------- */
function marqueeFront(f: FrameCtx, t: Theme) {
  const { c, W, H, u, rect } = f
  const handle = f.handle || '@yourhandle'
  const by = H - 150 * u
  const bh = 80 * u
  badge(f, t, rect.x + rect.w - 40 * u, rect.y - 40 * u, 60 * u)
  c.save()
  c.shadowColor = t.accent
  c.shadowBlur = 30 * u
  c.fillStyle = t.accent
  c.fillRect(0, by, W, bh)
  c.restore()
  c.fillStyle = '#0a0a0a'
  c.fillRect(0, by, W, 5 * u)
  c.fillRect(0, by + bh - 5 * u, W, 5 * u)
  c.save()
  c.beginPath()
  c.rect(0, by, W, bh)
  c.clip()
  c.font = `700 ${40 * u}px ${DISPLAY}`
  const tw = Math.min(c.measureText(handle).width, 380 * u)
  const step = tw + 190 * u
  for (let x = 24 * u; x < W; x += step) {
    xLogo(c, x + 20 * u, by + bh / 2, 32 * u, '#0a0a0a')
    c.fillStyle = '#0a0a0a'
    c.textBaseline = 'middle'
    c.textAlign = 'left'
    c.fillText(handle, x + 56 * u, by + bh / 2 + 2 * u, tw)
    const dx = x + 56 * u + tw + 46 * u
    c.beginPath()
    c.moveTo(dx, by + bh / 2 - 12 * u)
    c.lineTo(dx + 12 * u, by + bh / 2)
    c.lineTo(dx, by + bh / 2 + 12 * u)
    c.lineTo(dx - 12 * u, by + bh / 2)
    c.fill()
  }
  c.restore()
}

/* ---------- tilt: photo tilted like a pinned print ---------- */
const TILT = 0.05

function tiltBack(f: FrameCtx, t: Theme, seed: number) {
  const { c, W, H, u, rect } = f
  darkBg(f, t)
  candles(f, t, seed, W * 0.45, W, 190 * u, 240 * u)
  pixels(f, t, seed + 1, 14 * u, H - 14 * u, 1, -1, 8, 7, 32 * u)
  tilted(f, TILT, () => {
    c.save()
    rr(c, rect.x + 22 * u, rect.y + 22 * u, rect.w, rect.h, rect.r)
    c.fillStyle = hexA(t.accent, 0.22)
    c.fill()
    c.restore()
    glowBorder(f, t)
  })
}

function tiltFront(f: FrameCtx, t: Theme) {
  const { c, u, rect } = f
  tilted(f, TILT, () => {
    const strip = (x: number, y: number, a: number) => {
      c.save()
      c.translate(x, y)
      c.rotate(a)
      c.fillStyle = hexA(t.hi, 0.55)
      c.fillRect(-62 * u, -19 * u, 124 * u, 38 * u)
      c.restore()
    }
    strip(rect.x + 6 * u, rect.y + 6 * u, -Math.PI / 4)
    strip(rect.x + rect.w - 6 * u, rect.y + rect.h - 6 * u, -Math.PI / 4)
  })
  const cx = rect.x + rect.w / 2
  const cy = rect.y + rect.h / 2
  const rot = (x: number, y: number) => ({
    x: cx + (x - cx) * Math.cos(TILT) - (y - cy) * Math.sin(TILT),
    y: cy + (x - cx) * Math.sin(TILT) + (y - cy) * Math.cos(TILT),
  })
  const tl = rot(rect.x + 30 * u, rect.y)
  badge(f, t, tl.x, tl.y - 24 * u, 64 * u)
  sparkle(c, tl.x + 92 * u, tl.y - 70 * u, 18 * u, t.hi)
  const br = rot(rect.x + rect.w, rect.y + rect.h)
  handleTag(f, t, br.x, br.y + 40 * u, 70 * u)
}

/* ---------- sidebar: vertical handle bar on the left ---------- */
function sidebarBack(f: FrameCtx, t: Theme, seed: number) {
  const { c, W, H, u } = f
  darkBg(f, t)
  candles(f, t, seed, W * 0.5, W, 150 * u, 150 * u)
  glowBorder(f, t)
  neonCard(f, { x: 40 * u, y: 60 * u, w: 150 * u, h: H - 120 * u, r: 20 * u }, t)
  c.save()
  c.strokeStyle = hexA(t.accent, 0.5)
  c.lineWidth = 2 * u
  c.beginPath()
  c.moveTo(60 * u, 270 * u)
  c.lineTo(170 * u, 270 * u)
  c.stroke()
  c.restore()
}

function sidebarFront(f: FrameCtx, t: Theme) {
  const { c, H, u } = f
  const handle = f.handle || '@yourhandle'
  badge(f, t, 115 * u, 152 * u, 52 * u)
  sparkle(c, 168 * u, 96 * u, 12 * u, t.hi)
  c.save()
  c.translate(115 * u, (270 + (H - 160 * u)) / 2 + 20 * u)
  c.rotate(-Math.PI / 2)
  c.font = `700 ${46 * u}px ${DISPLAY}`
  const avail = H - 160 * u - 270 * u - 40 * u
  const tw = Math.min(c.measureText(handle).width, avail - 70 * u)
  xLogo(c, -tw / 2 - 36 * u, 0, 36 * u, '#ffffff')
  c.fillStyle = '#ffffff'
  c.textAlign = 'left'
  c.textBaseline = 'middle'
  c.fillText(handle, -tw / 2, 2 * u, tw)
  c.restore()
  c.save()
  c.translate(115 * u, H - 90 * u)
  c.rotate(-Math.PI / 2)
  hazard(c, -52 * u, -12 * u, 4, 12 * u, 22 * u, t.accent)
  c.restore()
}

/* ---------- cut: chamfered photo outline ---------- */
const cutShape: NonNullable<FrameDef['shape']> = (c, r, inflate, u) => {
  const big = 104 * u + inflate * 0.41
  const small = 28 * u + inflate * 0.41
  const x0 = r.x - inflate
  const y0 = r.y - inflate
  const x1 = r.x + r.w + inflate
  const y1 = r.y + r.h + inflate
  c.moveTo(x0 + big, y0)
  c.lineTo(x1 - small, y0)
  c.lineTo(x1, y0 + small)
  c.lineTo(x1, y1 - big)
  c.lineTo(x1 - big, y1)
  c.lineTo(x0 + small, y1)
  c.lineTo(x0, y1 - small)
  c.lineTo(x0, y0 + big)
  c.closePath()
}

function cutBack(f: FrameCtx, t: Theme, seed: number) {
  const { W, H, u } = f
  darkBg(f, t)
  candles(f, t, seed, W * 0.5, W, 175 * u, 230 * u)
  pixels(f, t, seed + 1, 14 * u, H - 14 * u, 1, -1, 9, 8, 34 * u)
  glowBorder(f, t, cutShape)
}

function cutFront(f: FrameCtx, t: Theme) {
  const { c, u, rect } = f
  badge(f, t, rect.x + 30 * u, rect.y + 30 * u, 54 * u)
  sparkle(c, rect.x + 100 * u, rect.y - 44 * u, 16 * u, t.hi)
  const tagX = handleTag(f, t, rect.x + rect.w + 4 * u, rect.y + rect.h + 28 * u, 74 * u)
  hazard(c, tagX - 190 * u, rect.y + rect.h + 52 * u, 4, 16 * u, 24 * u, t.accent)
}

function build(t: Theme, l: Layout): FrameDef {
  const seed = seedOf(t, l)
  const base = { id: `cl-${l}-${t.id}`, name: `${LAYOUT_NAMES[l]} ${t.name}`, category: 'creator' as const }
  switch (l) {
    case 'split':
      return { ...base, layout: (W, H, u) => splitGeom(W, H, u).photo, back: (f) => splitBack(f, t, seed), front: (f) => splitFront(f, t) }
    case 'header':
      return { ...base, layout: (W, H, u) => pad(W, H, 200 * u, 84 * u, 124 * u, 84 * u, 24 * u), back: (f) => headerBack(f, t, seed), front: (f) => headerFront(f, t) }
    case 'marquee':
      return {
        ...base,
        layout: (W, H, u) => pad(W, H, 112 * u, 84 * u, 210 * u, 84 * u, 24 * u),
        back: (f) => {
          darkBg(f, t)
          candles(f, t, seed, f.W * 0.5, f.W, 175 * f.u, 230 * f.u)
          glowBorder(f, t)
        },
        front: (f) => marqueeFront(f, t),
      }
    case 'tilt':
      return { ...base, tilt: TILT, layout: (W, H, u) => pad(W, H, 150 * u, 120 * u, 150 * u, 120 * u, 20 * u), back: (f) => tiltBack(f, t, seed), front: (f) => tiltFront(f, t) }
    case 'sidebar':
      return { ...base, layout: (W, H, u) => ({ x: 250 * u, y: 90 * u, w: W - 250 * u - 70 * u, h: H - 180 * u, r: 22 * u }), back: (f) => sidebarBack(f, t, seed), front: (f) => sidebarFront(f, t) }
    case 'cut':
      return { ...base, shape: cutShape, layout: (W, H, u) => pad(W, H, 128 * u, 84 * u, 124 * u, 84 * u, 0), back: (f) => cutBack(f, t, seed), front: (f) => cutFront(f, t) }
  }
}

const LAYOUTS = Object.keys(LAYOUT_NAMES) as Layout[]
const PICKED = PICK.map((id) => THEMES.find((t) => t.id === id)).filter((t): t is Theme => Boolean(t))

export const LAYOUT_FRAMES: FrameDef[] = LAYOUTS.flatMap((l) => PICKED.map((t) => build(t, l)))
