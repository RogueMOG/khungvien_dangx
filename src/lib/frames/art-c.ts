import { DISPLAY, MONO, alpha, fill, handleOf, label, measure, rand, seedOf } from './art-kit'
import { type FrameCtx, type FrameDef, drawCover, pad, rr } from './types'

/* ---------- Art deco ---------- */
const DECOS = [
  { id: 'gold', name: 'Vàng đen', bg: '#0b0b0f', c1: '#f6e27a', c2: '#b8860b' },
  { id: 'silver', name: 'Bạc xanh', bg: '#0a1226', c1: '#f1f5ff', c2: '#8c9bbd' },
  { id: 'rose', name: 'Hồng đồng', bg: '#2a0a14', c1: '#ffd1c7', c2: '#c97b84' },
  { id: 'emerald', name: 'Ngọc lục', bg: '#04201a', c1: '#f6e27a', c2: '#3ddc97' },
]

const chamfer = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, k: number) => {
  c.beginPath()
  c.moveTo(x + k, y)
  c.lineTo(x + w - k, y)
  c.lineTo(x + w, y + k)
  c.lineTo(x + w, y + h - k)
  c.lineTo(x + w - k, y + h)
  c.lineTo(x + k, y + h)
  c.lineTo(x, y + h - k)
  c.lineTo(x, y + k)
  c.closePath()
}

const deco: FrameDef[] = DECOS.map((d) => ({
  id: `ar-deco-${d.id}`,
  name: `Art deco ${d.name}`,
  category: 'editorial',
  layout: (W, H, u) => pad(W, H, 180 * u, 150 * u, 170 * u, 150 * u, 0),
  back: (f) => {
    const { c, W, H, u, rect } = f
    fill(f, d.bg)
    const g = c.createLinearGradient(0, 0, W, 0)
    g.addColorStop(0, d.c2)
    g.addColorStop(0.5, d.c1)
    g.addColorStop(1, d.c2)
    c.save()
    c.strokeStyle = alpha(d.c1, 0.1)
    c.lineWidth = 3 * u
    c.beginPath()
    for (let i = -10; i <= 10; i++) {
      c.moveTo(W / 2, H + 40 * u)
      c.lineTo(W / 2 + i * W * 0.12, 0)
    }
    c.stroke()
    c.restore()
    c.strokeStyle = g
    c.lineWidth = 5 * u
    c.strokeRect(30 * u, 30 * u, W - 60 * u, H - 60 * u)
    c.lineWidth = 2 * u
    c.strokeRect(48 * u, 48 * u, W - 96 * u, H - 96 * u)
    for (const [cx, cy, sx, sy] of [[48, 48, 1, 1], [W / u - 48, 48, -1, 1], [48, H / u - 48, 1, -1], [W / u - 48, H / u - 48, -1, -1]] as const) {
      c.save()
      c.translate(cx * u, cy * u)
      c.scale(sx, sy)
      c.lineWidth = 3 * u
      for (const r of [36, 62, 88]) {
        c.beginPath()
        c.arc(0, 0, r * u, 0, Math.PI / 2)
        c.stroke()
      }
      c.restore()
    }
    c.lineWidth = 7 * u
    chamfer(c, rect.x - 16 * u, rect.y - 16 * u, rect.w + 32 * u, rect.h + 32 * u, 26 * u)
    c.stroke()
    c.lineWidth = 2 * u
    chamfer(c, rect.x - 30 * u, rect.y - 30 * u, rect.w + 60 * u, rect.h + 60 * u, 40 * u)
    c.stroke()
    c.fillStyle = g
    c.save()
    c.translate(W / 2, 92 * u)
    c.rotate(Math.PI / 4)
    c.fillRect(-12 * u, -12 * u, 24 * u, 24 * u)
    c.restore()
    c.fillRect(W / 2 - 300 * u, 91 * u, 250 * u, 3 * u)
    c.fillRect(W / 2 + 50 * u, 91 * u, 250 * u, 3 * u)
    label(f, (f.caption || 'PREMIUM EDITION').toUpperCase(), W / 2, 134 * u, 38 * u, d.c1, { align: 'center', spacing: 10 * u, max: W - 340 * u, weight: 500 })
    c.fillRect(W / 2 - 300 * u, H - 97 * u, 250 * u, 3 * u)
    c.fillRect(W / 2 + 50 * u, H - 97 * u, 250 * u, 3 * u)
    label(f, handleOf(f).toUpperCase(), W / 2, H - 96 * u, 30 * u, d.c1, { align: 'center', spacing: 6 * u, max: 500 * u, weight: 500 })
  },
}))

/* ---------- Thẻ game / HUD ---------- */
const GAMES = [
  { id: 'violet', name: 'Tím', b1: '#1a0b3b', b2: '#4b1d95', a: '#a66bff' },
  { id: 'lime', name: 'Lục', b1: '#07210f', b2: '#1c6b2e', a: '#9dff3d' },
  { id: 'ember', name: 'Cam', b1: '#2a0f05', b2: '#8f3a0c', a: '#ff9a3d' },
  { id: 'aqua', name: 'Xanh lơ', b1: '#04202b', b2: '#0b5f7a', a: '#3df0ff' },
]

function bar(f: FrameCtx, x: number, y: number, w: number, h: number, pct: number, color: string, ink = '#000') {
  const { c, u } = f
  c.fillStyle = 'rgba(0,0,0,0.55)'
  rr(c, x, y, w, h, h / 2)
  c.fill()
  c.save()
  rr(c, x + 3 * u, y + 3 * u, (w - 6 * u) * pct, h - 6 * u, (h - 6 * u) / 2)
  c.fillStyle = color
  c.fill()
  c.restore()
  c.strokeStyle = ink
  c.lineWidth = 3 * u
  rr(c, x, y, w, h, h / 2)
  c.stroke()
}

const game: FrameDef[] = GAMES.map((g) => ({
  id: `ar-game-${g.id}`,
  name: `Thẻ game ${g.name}`,
  category: 'playful',
  layout: (W, H, u) => pad(W, H, 200 * u, 90 * u, 190 * u, 90 * u, 14 * u),
  back: (f) => {
    const { c, W, H, u, rect } = f
    const gr = c.createLinearGradient(0, 0, W, H)
    gr.addColorStop(0, g.b1)
    gr.addColorStop(1, g.b2)
    fill(f, gr)
    c.fillStyle = 'rgba(255,255,255,0.06)'
    for (let y = 20 * u; y < H; y += 40 * u) for (let x = 20 * u; x < W; x += 40 * u) c.fillRect(x, y, 4 * u, 4 * u)
    c.save()
    c.shadowColor = g.a
    c.shadowBlur = 24 * u
    c.strokeStyle = g.a
    c.lineWidth = 6 * u
    rr(c, rect.x - 10 * u, rect.y - 10 * u, rect.w + 20 * u, rect.h + 20 * u, 22 * u)
    c.stroke()
    c.restore()
  },
  front: (f) => {
    const { c, W, u, rect } = f
    const h = handleOf(f)
    const ax = rect.x
    const ay = 40 * u
    c.fillStyle = 'rgba(0,0,0,0.5)'
    c.fillRect(ax, ay, 118 * u, 118 * u)
    c.strokeStyle = g.a
    c.lineWidth = 5 * u
    c.strokeRect(ax, ay, 118 * u, 118 * u)
    if (f.avatar) {
      c.save()
      c.beginPath()
      c.rect(ax, ay, 118 * u, 118 * u)
      c.clip()
      drawCover(c, f.avatar, ax + 59 * u, ay + 59 * u, 118 * u)
      c.restore()
    } else {
      label(f, (h.replace('@', '')[0] ?? 'F').toUpperCase(), ax + 59 * u, ay + 62 * u, 84 * u, g.a, { align: 'center' })
    }
    label(f, h, ax + 146 * u, ay + 26 * u, 42 * u, '#ffffff', { max: rect.w * 0.4 })
    const lvx = ax + 146 * u + Math.min(measure(f, h, 42 * u), rect.w * 0.4) + 20 * u
    c.fillStyle = g.a
    rr(c, lvx, ay + 4 * u, 110 * u, 44 * u, 10 * u)
    c.fill()
    label(f, 'LV 24', lvx + 55 * u, ay + 27 * u, 28 * u, '#000000', { align: 'center' })
    const bw = Math.min(520 * u, rect.w * 0.5)
    bar(f, ax + 146 * u, ay + 64 * u, bw, 26 * u, 0.78, '#ff4b5c')
    bar(f, ax + 146 * u, ay + 98 * u, bw * 0.8, 20 * u, 0.55, '#4ad7ff')
    const mx = rect.x + rect.w - 118 * u
    c.fillStyle = 'rgba(0,0,0,0.55)'
    c.fillRect(mx, ay, 118 * u, 118 * u)
    c.strokeStyle = alpha(g.a, 0.4)
    c.lineWidth = 2 * u
    c.beginPath()
    for (let i = 1; i < 4; i++) {
      c.moveTo(mx + i * 29.5 * u, ay); c.lineTo(mx + i * 29.5 * u, ay + 118 * u)
      c.moveTo(mx, ay + i * 29.5 * u); c.lineTo(mx + 118 * u, ay + i * 29.5 * u)
    }
    c.stroke()
    c.strokeStyle = g.a
    c.lineWidth = 5 * u
    c.strokeRect(mx, ay, 118 * u, 118 * u)
    c.fillStyle = '#ff4b5c'
    c.beginPath()
    c.arc(mx + 70 * u, ay + 50 * u, 8 * u, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#ffffff'
    c.beginPath()
    c.arc(mx + 40 * u, ay + 78 * u, 7 * u, 0, Math.PI * 2)
    c.fill()
    const by = rect.y + rect.h + 40 * u
    label(f, 'XP', rect.x, by + 13 * u, 28 * u, g.a, { font: MONO })
    bar(f, rect.x + 62 * u, by, rect.w - 62 * u, 26 * u, 0.64, '#ffd23f')
    c.strokeStyle = 'rgba(0,0,0,0.5)'
    c.lineWidth = 2 * u
    c.beginPath()
    for (let i = 1; i < 10; i++) {
      const x = rect.x + 62 * u + ((rect.w - 62 * u) / 10) * i
      c.moveTo(x, by + 4 * u)
      c.lineTo(x, by + 22 * u)
    }
    c.stroke()
    ;['Q', 'W', 'E', 'R'].forEach((k, i) => {
      const x = rect.x + i * 76 * u
      c.fillStyle = 'rgba(0,0,0,0.55)'
      c.fillRect(x, by + 46 * u, 64 * u, 64 * u)
      c.strokeStyle = g.a
      c.lineWidth = 4 * u
      c.strokeRect(x, by + 46 * u, 64 * u, 64 * u)
      label(f, k, x + 32 * u, by + 79 * u, 30 * u, '#ffffff', { align: 'center', font: MONO })
    })
    label(f, (f.caption || 'PLAYER ONE').toUpperCase(), W - 90 * u, by + 78 * u, 34 * u, g.a, { align: 'right', spacing: 4 * u, max: rect.w * 0.45 })
  },
}))

/* ---------- Bản tin TV (lower third) ---------- */
const NEWS = [
  { id: 'red', name: 'Đỏ', acc: '#e11d2e' },
  { id: 'blue', name: 'Xanh dương', acc: '#1459ff' },
  { id: 'green', name: 'Xanh lá', acc: '#00a86b' },
  { id: 'gold', name: 'Vàng', acc: '#f5b301' },
]

const news: FrameDef[] = NEWS.map((n) => ({
  id: `ar-news-${n.id}`,
  name: `Bản tin TV ${n.name}`,
  category: 'editorial',
  layout: (W, H, u) => pad(W, H, 26 * u, 26 * u, 26 * u, 26 * u, 0),
  back: (f) => fill(f, '#0a0a0a'),
  front: (f) => {
    const { c, u, rect } = f
    const inkOn = n.id === 'gold' ? '#0a0a0a' : '#ffffff'
    const g = c.createLinearGradient(0, rect.y + rect.h * 0.55, 0, rect.y + rect.h)
    g.addColorStop(0, 'rgba(0,0,0,0)')
    g.addColorStop(1, 'rgba(0,0,0,0.65)')
    c.fillStyle = g
    c.fillRect(rect.x, rect.y + rect.h * 0.55, rect.w, rect.h * 0.45)
    c.fillStyle = n.acc
    c.beginPath()
    c.moveTo(rect.x + 30 * u, rect.y + 30 * u)
    c.lineTo(rect.x + 290 * u, rect.y + 30 * u)
    c.lineTo(rect.x + 262 * u, rect.y + 90 * u)
    c.lineTo(rect.x + 30 * u, rect.y + 90 * u)
    c.closePath()
    c.fill()
    label(f, 'LIVE', rect.x + 62 * u, rect.y + 61 * u, 38 * u, inkOn, { spacing: 5 * u })
    c.fillStyle = '#ff2b2b'
    c.beginPath()
    c.arc(rect.x + 44 * u, rect.y + 60 * u, 8 * u, 0, Math.PI * 2)
    c.fill()
    c.strokeStyle = '#ffffff'
    c.lineWidth = 5 * u
    c.beginPath()
    c.arc(rect.x + rect.w - 70 * u, rect.y + 70 * u, 38 * u, 0, Math.PI * 2)
    c.stroke()
    label(f, 'F', rect.x + rect.w - 70 * u, rect.y + 72 * u, 42 * u, '#ffffff', { align: 'center' })
    const by = rect.y + rect.h - 210 * u
    c.fillStyle = n.acc
    c.beginPath()
    c.moveTo(rect.x + 40 * u, by)
    c.lineTo(rect.x + 190 * u, by)
    c.lineTo(rect.x + 168 * u, by + 54 * u)
    c.lineTo(rect.x + 40 * u, by + 54 * u)
    c.closePath()
    c.fill()
    label(f, 'NEWS', rect.x + 62 * u, by + 28 * u, 30 * u, inkOn, { spacing: 4 * u })
    c.save()
    c.shadowColor = 'rgba(0,0,0,0.4)'
    c.shadowBlur = 16 * u
    c.fillStyle = '#ffffff'
    c.fillRect(rect.x + 40 * u, by + 54 * u, rect.w - 140 * u, 84 * u)
    c.restore()
    label(f, (f.caption || handleOf(f)).toUpperCase(), rect.x + 66 * u, by + 97 * u, 50 * u, '#0a0a0a', { max: rect.w - 200 * u })
    c.fillStyle = '#111111'
    c.fillRect(rect.x + 40 * u, by + 138 * u, rect.w - 140 * u, 46 * u)
    label(f, handleOf(f), rect.x + 66 * u, by + 162 * u, 28 * u, '#ffffff', { font: MONO, weight: 500, max: rect.w - 220 * u })
    c.fillStyle = n.acc
    c.fillRect(rect.x + 40 * u, by + 138 * u, 8 * u, 46 * u)
  },
}))

/* ---------- Bài đăng giả lập ---------- */
type PostKind = 'xlight' | 'xdim' | 'thread' | 'chat'
const POSTS: { id: PostKind; name: string; bg: string; card: string; ink: string; sub: string; line: string }[] = [
  { id: 'xlight', name: 'X sáng', bg: '#e8eef3', card: '#ffffff', ink: '#0f1419', sub: '#536471', line: '#cfd9de' },
  { id: 'xdim', name: 'X tối', bg: '#05080c', card: '#15202b', ink: '#f7f9f9', sub: '#8b98a5', line: '#38444d' },
  { id: 'thread', name: 'Chuỗi', bg: '#f0f0f0', card: '#ffffff', ink: '#101010', sub: '#8e8e93', line: '#d9d9de' },
  { id: 'chat', name: 'Tin nhắn', bg: '#eef0f4', card: '#e9e9eb', ink: '#101010', sub: '#8e8e93', line: '#d9d9de' },
]

function avatar(f: FrameCtx, x: number, y: number, r: number, color: string) {
  const { c } = f
  const g = c.createLinearGradient(x - r, y - r, x + r, y + r)
  g.addColorStop(0, color)
  g.addColorStop(1, '#7c5cff')
  c.fillStyle = g
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
  if (f.avatar) {
    c.save()
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.clip()
    drawCover(c, f.avatar, x, y, r * 2)
    c.restore()
  } else {
    label(f, (handleOf(f).replace('@', '')[0] ?? 'F').toUpperCase(), x, y + r * 0.06, r * 1.1, '#ffffff', { align: 'center' })
  }
}

function tick(f: FrameCtx, x: number, y: number, r: number) {
  const { c } = f
  c.fillStyle = '#1d9bf0'
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
  c.strokeStyle = '#ffffff'
  c.lineWidth = r * 0.28
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.beginPath()
  c.moveTo(x - r * 0.45, y + r * 0.02)
  c.lineTo(x - r * 0.1, y + r * 0.38)
  c.lineTo(x + r * 0.5, y - r * 0.32)
  c.stroke()
}

function icons(f: FrameCtx, x: number, y: number, gap: number, color: string) {
  const { c, u } = f
  c.save()
  c.strokeStyle = color
  c.lineWidth = 4 * u
  c.lineCap = 'round'
  c.lineJoin = 'round'
  rr(c, x, y - 14 * u, 34 * u, 26 * u, 8 * u)
  c.stroke()
  c.beginPath()
  c.moveTo(x + 8 * u, y + 12 * u); c.lineTo(x + 6 * u, y + 24 * u); c.lineTo(x + 18 * u, y + 12 * u)
  c.stroke()
  const rx = x + gap
  c.beginPath()
  c.moveTo(rx, y - 6 * u); c.lineTo(rx + 28 * u, y - 6 * u); c.lineTo(rx + 20 * u, y - 14 * u)
  c.moveTo(rx + 34 * u, y + 8 * u); c.lineTo(rx + 6 * u, y + 8 * u); c.lineTo(rx + 14 * u, y + 16 * u)
  c.stroke()
  const hx = x + gap * 2 + 17 * u
  c.beginPath()
  c.moveTo(hx, y + 14 * u)
  c.bezierCurveTo(hx - 34 * u, y - 6 * u, hx - 16 * u, y - 28 * u, hx, y - 10 * u)
  c.bezierCurveTo(hx + 16 * u, y - 28 * u, hx + 34 * u, y - 6 * u, hx, y + 14 * u)
  c.stroke()
  const sx = x + gap * 3
  c.beginPath()
  c.moveTo(sx + 17 * u, y + 14 * u); c.lineTo(sx + 17 * u, y - 16 * u)
  c.moveTo(sx + 5 * u, y - 5 * u); c.lineTo(sx + 17 * u, y - 17 * u); c.lineTo(sx + 29 * u, y - 5 * u)
  c.stroke()
  c.restore()
}

const posts: FrameDef[] = POSTS.map((p) => ({
  id: `ar-post-${p.id}`,
  name: `Bài đăng ${p.name}`,
  category: 'editorial',
  layout: (W, H, u) => {
    if (p.id === 'chat') return { x: 250 * u, y: 70 * u, w: W - 250 * u - 150 * u, h: H - 70 * u - 190 * u, r: 34 * u }
    if (p.id === 'thread') return { x: 250 * u, y: 200 * u, w: W - 250 * u - 120 * u, h: H - 200 * u - 190 * u, r: 28 * u }
    return { x: 120 * u, y: 210 * u, w: W - 240 * u, h: H - 210 * u - 190 * u, r: 28 * u }
  },
  back: (f) => {
    const { c, W, H, u, rect } = f
    const h = handleOf(f)
    fill(f, p.bg)
    if (p.id === 'chat') {
      c.fillStyle = p.card
      rr(c, rect.x - 16 * u, rect.y - 16 * u, rect.w + 32 * u, rect.h + 32 * u, rect.r + 12 * u)
      c.fill()
      c.beginPath()
      c.moveTo(rect.x - 16 * u, rect.y + rect.h - 10 * u)
      c.quadraticCurveTo(rect.x - 30 * u, rect.y + rect.h + 16 * u, rect.x - 50 * u, rect.y + rect.h + 16 * u)
      c.quadraticCurveTo(rect.x - 20 * u, rect.y + rect.h + 22 * u, rect.x + 20 * u, rect.y + rect.h + 16 * u)
      c.fill()
      avatar(f, 150 * u, rect.y + rect.h - 20 * u, 52 * u, '#ff7ab8')
      label(f, h, rect.x, rect.y - 46 * u, 28 * u, p.sub, { weight: 500 })
      label(f, f.caption || 'Delivered', rect.x + rect.w + 16 * u, rect.y + rect.h + 56 * u, 24 * u, p.sub, { align: 'right', weight: 500 })
      return
    }
    const card = p.id === 'thread' ? { x: 70 * u, y: 50 * u, w: W - 140 * u, h: H - 100 * u } : { x: 70 * u, y: 50 * u, w: W - 140 * u, h: H - 100 * u }
    c.save()
    c.shadowColor = 'rgba(0,0,0,0.12)'
    c.shadowBlur = 30 * u
    c.shadowOffsetY = 10 * u
    c.fillStyle = p.card
    rr(c, card.x, card.y, card.w, card.h, 36 * u)
    c.fill()
    c.restore()
    if (p.id === 'thread') {
      avatar(f, 170 * u, 130 * u, 46 * u, '#ff9a3d')
      c.strokeStyle = p.line
      c.lineWidth = 5 * u
      c.beginPath()
      c.moveTo(170 * u, 190 * u)
      c.lineTo(170 * u, H - 150 * u)
      c.stroke()
      label(f, h.replace('@', ''), 250 * u, 108 * u, 36 * u, p.ink, { max: W * 0.4 })
      tick(f, 250 * u + measure(f, h.replace('@', ''), 36 * u) + 24 * u, 108 * u, 14 * u)
      label(f, f.caption || 'now', 250 * u, 154 * u, 30 * u, p.sub, { weight: 500, max: W * 0.5 })
      icons(f, 250 * u, H - 128 * u, 90 * u, p.sub)
      return
    }
    avatar(f, 190 * u, 138 * u, 54 * u, '#ffb21a')
    label(f, h.replace('@', ''), 270 * u, 116 * u, 38 * u, p.ink, { max: W * 0.4 })
    tick(f, 270 * u + measure(f, h.replace('@', ''), 38 * u) + 26 * u, 116 * u, 15 * u)
    label(f, `${h} · ${f.caption || 'now'}`, 270 * u, 162 * u, 28 * u, p.sub, { weight: 500, font: "'DM Sans', sans-serif", max: W * 0.55 })
    c.strokeStyle = p.line
    c.lineWidth = 3 * u
    c.beginPath()
    c.moveTo(rect.x, H - 150 * u)
    c.lineTo(rect.x + rect.w, H - 150 * u)
    c.stroke()
    icons(f, rect.x + 10 * u, H - 100 * u, Math.min(180 * u, rect.w / 4.4), p.sub)
  },
  front: (f) => {
    if (p.id === 'xlight' || p.id === 'xdim') {
      f.c.strokeStyle = p.line
      f.c.lineWidth = 3 * f.u
      rr(f.c, f.rect.x, f.rect.y, f.rect.w, f.rect.h, f.rect.r)
      f.c.stroke()
    }
  },
}))

export const ART_C: FrameDef[] = [...deco, ...game, ...news, ...posts]
void DISPLAY
void rand
void seedOf
