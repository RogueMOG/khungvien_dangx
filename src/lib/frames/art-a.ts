import { DISPLAY, MONO, alpha, fill, halftone, handleOf, hardShadow, heart, label, measure, outline, pals, pill, rand, seedOf, squiggle, starPath, vGrad } from './art-kit'
import { type FrameCtx, type FrameDef, pad, rr } from './types'

/* ---------- Sổ lưu niệm (scrapbook) ---------- */
const scrap: FrameDef[] = pals('sunny', 'candy', 'ocean', 'mint').map((p) => ({
  id: `ar-scrap-${p.id}`,
  name: `Sổ lưu niệm ${p.name}`,
  category: 'playful',
  layout: (W, H, u) => pad(W, H, 120 * u, 130 * u, 150 * u, 130 * u, 6 * u),
  back: (f) => {
    const { c, W, H, u, rect } = f
    fill(f, p.bg2)
    c.fillStyle = alpha(p.ink, 0.12)
    for (let y = 20 * u; y < H; y += 34 * u) for (let x = 20 * u; x < W; x += 34 * u) c.fillRect(x, y, 3 * u, 3 * u)
    const r = rand(seedOf(p.id + 'scrap'))
    const cols = [p.a, p.b, p.c]
    for (let i = 0; i < 30; i++) {
      const x = r() * W
      const y = r() * H
      if (x > rect.x - 50 * u && x < rect.x + rect.w + 50 * u && y > rect.y - 50 * u && y < rect.y + rect.h + 50 * u) continue
      const s = (14 + r() * 16) * u
      c.save()
      c.fillStyle = cols[i % 3]
      c.strokeStyle = cols[i % 3]
      c.lineWidth = 5 * u
      c.lineCap = 'round'
      if (i % 3 === 0) {
        starPath(c, x, y, s, s * 0.45, 5, r() * 3)
        c.fill()
      } else if (i % 3 === 1) {
        heart(c, x, y, s * 0.8)
        c.fill()
      } else {
        squiggle(c, x - s, y, s * 2.4, s * 0.35, s * 0.6)
        c.stroke()
      }
      c.restore()
    }
    c.save()
    c.shadowColor = 'rgba(0,0,0,0.25)'
    c.shadowBlur = 26 * u
    c.shadowOffsetY = 12 * u
    c.fillStyle = p.paper
    rr(c, rect.x - 26 * u, rect.y - 26 * u, rect.w + 52 * u, rect.h + 52 * u, 10 * u)
    c.fill()
    c.restore()
  },
  front: (f) => {
    const { c, W, u, rect } = f
    const strip = (x: number, y: number, a: number) => {
      c.save()
      c.translate(x, y)
      c.rotate(a)
      c.fillStyle = alpha(p.b, 0.8)
      c.fillRect(-64 * u, -19 * u, 128 * u, 38 * u)
      c.restore()
    }
    strip(rect.x - 16 * u, rect.y - 16 * u, -Math.PI / 4)
    strip(rect.x + rect.w + 16 * u, rect.y - 16 * u, Math.PI / 4)
    const h = handleOf(f)
    const w = measure(f, h, 40 * u) + 90 * u
    c.save()
    c.translate(rect.x + rect.w - w / 2 - 10 * u, rect.y + rect.h + 62 * u)
    c.rotate(-0.06)
    pill(f, -w / 2 + 6 * u, -30 * u + 6 * u, w, 60 * u, p.ink)
    pill(f, -w / 2, -30 * u, w, 60 * u, p.a, p.ink, 4 * u)
    label(f, h, 0, 2 * u, 36 * u, '#ffffff', { align: 'center', max: w - 40 * u })
    c.restore()
    c.save()
    c.translate(W - 80 * u, 86 * u)
    c.rotate(0.2)
    starPath(c, 0, 0, 56 * u, 36 * u, 10)
    c.fillStyle = p.b
    c.fill()
    c.strokeStyle = p.ink
    c.lineWidth = 4 * u
    c.stroke()
    label(f, 'NEW', 0, 2 * u, 28 * u, p.ink, { align: 'center' })
    c.restore()
  },
}))

/* ---------- Vaporwave window ---------- */
interface Vapor { id: string; name: string; top: string; mid: string; s1: string; s2: string; grid: string; t1: string; t2: string }
const VAPOR: Vapor[] = [
  { id: 'sunset', name: 'Hoàng hôn', top: '#2b1055', mid: '#ff4fa3', s1: '#ffd23f', s2: '#ff4fa3', grid: '#00f5d4', t1: '#ff4fa3', t2: '#7873f5' },
  { id: 'mint', name: 'Bạc hà', top: '#0f2027', mid: '#00bfa5', s1: '#fee440', s2: '#f15bb5', grid: '#9b5de5', t1: '#00bbf9', t2: '#9b5de5' },
  { id: 'grape', name: 'Nho', top: '#1a0b3b', mid: '#8b5cf6', s1: '#ffcf33', s2: '#ff5fa2', grid: '#ff5fa2', t1: '#8b5cf6', t2: '#ff5fa2' },
  { id: 'ice', name: 'Băng', top: '#0b2545', mid: '#4cc9f0', s1: '#ffffff', s2: '#a0e7ff', grid: '#ffffff', t1: '#4cc9f0', t2: '#7b8cff' },
]

function vaporBg(f: FrameCtx, v: Vapor) {
  const { c, W, H, u } = f
  const yH = H * 0.6
  const sky = vGrad(f, [[0, v.top], [1, v.mid]], 0, yH)
  c.fillStyle = sky
  c.fillRect(0, 0, W, yH)
  c.fillStyle = vGrad(f, [[0, '#12002b'], [1, '#2a0a52']], yH, H)
  c.fillRect(0, yH, W, H - yH)
  const r = rand(seedOf(v.id))
  c.fillStyle = 'rgba(255,255,255,0.8)'
  for (let i = 0; i < 40; i++) c.fillRect(r() * W, r() * yH * 0.8, 3 * u, 3 * u)
  c.save()
  c.beginPath()
  c.arc(W / 2, yH - 20 * u, 230 * u, 0, Math.PI * 2)
  c.clip()
  c.fillStyle = vGrad(f, [[0, v.s1], [1, v.s2]], yH - 250 * u, yH + 200 * u)
  c.fillRect(0, 0, W, H)
  c.fillStyle = sky
  for (let i = 0; i < 7; i++) c.fillRect(0, yH - 150 * u + i * 26 * u + i * i * 2 * u, W, (4 + i * 2.2) * u)
  c.restore()
  c.fillStyle = v.grid
  c.fillRect(0, yH, W, 3 * u)
  c.strokeStyle = alpha(v.grid, 0.7)
  c.lineWidth = 2 * u
  c.beginPath()
  for (let k = 1; k <= 9; k++) {
    const y = yH + (H - yH) * Math.pow(k / 9, 2)
    c.moveTo(0, y)
    c.lineTo(W, y)
  }
  for (let i = -14; i <= 14; i++) {
    c.moveTo(W / 2, yH)
    c.lineTo(W / 2 + i * W * 0.14, H)
  }
  c.stroke()
}

const vapor: FrameDef[] = VAPOR.map((v) => ({
  id: `ar-vapor-${v.id}`,
  name: `Vaporwave ${v.name}`,
  category: 'retro',
  layout: (W, H, u) => pad(W, H, 170 * u, 150 * u, 150 * u, 150 * u, 0),
  back: (f) => {
    const { c, u, rect } = f
    vaporBg(f, v)
    const win = { x: rect.x - 14 * u, y: rect.y - 74 * u, w: rect.w + 28 * u, h: rect.h + 74 * u + 58 * u, r: 0 }
    hardShadow(c, win, 16 * u, 16 * u, v.t1)
    c.fillStyle = '#e8e0ff'
    c.fillRect(win.x, win.y, win.w, win.h)
    const g = c.createLinearGradient(win.x, 0, win.x + win.w, 0)
    g.addColorStop(0, v.t1)
    g.addColorStop(1, v.t2)
    c.fillStyle = g
    c.fillRect(win.x, win.y, win.w, 60 * u)
    c.strokeStyle = '#1a0b3b'
    c.lineWidth = 5 * u
    c.strokeRect(win.x, win.y, win.w, win.h)
    c.beginPath()
    c.moveTo(win.x, win.y + 60 * u)
    c.lineTo(win.x + win.w, win.y + 60 * u)
    c.stroke()
    for (let i = 0; i < 3; i++) {
      c.fillStyle = '#e8e0ff'
      c.fillRect(win.x + win.w - (i + 1) * 46 * u, win.y + 14 * u, 32 * u, 32 * u)
      c.strokeRect(win.x + win.w - (i + 1) * 46 * u, win.y + 14 * u, 32 * u, 32 * u)
    }
    label(f, f.caption || 'photo.exe', win.x + 24 * u, win.y + 31 * u, 30 * u, '#ffffff', { max: win.w - 250 * u })
    label(f, handleOf(f), win.x + 20 * u, win.y + win.h - 28 * u, 26 * u, '#1a0b3b', { font: MONO, weight: 500, max: win.w - 40 * u })
  },
}))

/* ---------- Truyện tranh / pop-art ---------- */
const comic: FrameDef[] = pals('sunny', 'candy', 'ocean', 'coral').map((p) => ({
  id: `ar-comic-${p.id}`,
  name: `Truyện tranh ${p.name}`,
  category: 'retro',
  layout: (W, H, u) => pad(W, H, 100 * u, 110 * u, 150 * u, 110 * u, 6 * u),
  back: (f) => {
    const { c, u, rect } = f
    fill(f, p.bg)
    halftone(f, alpha(p.a, 0.5), 38 * u, 15 * u)
    hardShadow(c, rect, 20 * u, 20 * u, p.ink, 6 * u)
    c.fillStyle = '#ffffff'
    rr(c, rect.x - 6 * u, rect.y - 6 * u, rect.w + 12 * u, rect.h + 12 * u, 8 * u)
    c.fill()
    outline(c, rect, 6 * u, 8 * u, p.ink)
  },
  front: (f) => {
    const { c, u, rect } = f
    c.save()
    c.translate(rect.x + rect.w - 40 * u, rect.y + 56 * u)
    c.rotate(0.18)
    starPath(c, 0, 0, 120 * u, 84 * u, 14)
    c.fillStyle = p.paper
    c.fill()
    c.lineWidth = 7 * u
    c.strokeStyle = p.ink
    c.lineJoin = 'round'
    c.stroke()
    label(f, (f.caption || 'WOW!').toUpperCase(), 0, 4 * u, 38 * u, p.a, { align: 'center', max: 150 * u })
    c.restore()
    const h = handleOf(f)
    const w = measure(f, h, 36 * u) + 60 * u
    const x = rect.x - 10 * u
    const y = rect.y + rect.h + 34 * u
    c.fillStyle = p.ink
    c.fillRect(x + 8 * u, y + 8 * u, w, 64 * u)
    c.fillStyle = p.paper
    c.fillRect(x, y, w, 64 * u)
    c.strokeStyle = p.ink
    c.lineWidth = 6 * u
    c.strokeRect(x, y, w, 64 * u)
    label(f, h.toUpperCase(), x + 30 * u, y + 34 * u, 34 * u, p.ink, { max: w - 50 * u })
  },
}))

/* ---------- Bìa tạp chí ---------- */
interface Mag { id: string; name: string; bg: string; ink: string; acc: string }
const MAGS: Mag[] = [
  { id: 'paper', name: 'Giấy kem', bg: '#f4efe6', ink: '#14110f', acc: '#d7263d' },
  { id: 'noir', name: 'Đen', bg: '#0c0c0e', ink: '#f4f1ea', acc: '#ffcf33' },
  { id: 'cobalt', name: 'Cobalt', bg: '#1b3bd4', ink: '#ffffff', acc: '#ffe14d' },
  { id: 'blush', name: 'Hồng phấn', bg: '#f7d9de', ink: '#2a1118', acc: '#e5383b' },
]

const magazine: FrameDef[] = MAGS.map((m) => ({
  id: `ar-mag-${m.id}`,
  name: `Bìa tạp chí ${m.name}`,
  category: 'editorial',
  layout: (W, H, u) => pad(W, H, 240 * u, 56 * u, 56 * u, 56 * u, 0),
  back: (f) => {
    const { c, W, u, rect } = f
    fill(f, m.bg)
    c.fillStyle = m.ink
    c.fillRect(56 * u, 56 * u, W - 112 * u, 4 * u)
    label(f, 'NO. 01', 56 * u, 90 * u, 22 * u, m.ink, { font: MONO, weight: 500 })
    label(f, 'EXCLUSIVE', W - 56 * u, 90 * u, 22 * u, m.ink, { font: MONO, weight: 500, align: 'right' })
    label(f, (f.caption || 'FRAMEY').toUpperCase(), W / 2, 156 * u, 130 * u, m.ink, { align: 'center', max: W - 140 * u, spacing: -4 * u })
    c.fillStyle = m.acc
    c.fillRect(56 * u, rect.y - 22 * u, 120 * u, 8 * u)
    c.fillStyle = m.ink
    c.fillRect(176 * u, rect.y - 20 * u, W - 232 * u, 3 * u)
  },
  front: (f) => {
    const { c, u, rect } = f
    const g = c.createLinearGradient(0, rect.y + rect.h * 0.55, 0, rect.y + rect.h)
    g.addColorStop(0, 'rgba(0,0,0,0)')
    g.addColorStop(1, 'rgba(0,0,0,0.7)')
    c.fillStyle = g
    c.fillRect(rect.x, rect.y + rect.h * 0.55, rect.w, rect.h * 0.45)
    label(f, 'COVER STORY', rect.x + 40 * u, rect.y + rect.h - 120 * u, 26 * u, m.acc, { font: MONO, weight: 700, spacing: 4 * u })
    label(f, handleOf(f), rect.x + 40 * u, rect.y + rect.h - 66 * u, 66 * u, '#ffffff', { max: rect.w * 0.6 })
    const r = rand(seedOf(m.id))
    const bx = rect.x + rect.w - 200 * u
    const by = rect.y + rect.h - 100 * u
    c.fillStyle = '#ffffff'
    c.fillRect(bx, by, 160 * u, 70 * u)
    c.fillStyle = '#000000'
    for (let x = bx + 10 * u; x < bx + 150 * u; x += 6 * u) c.fillRect(x, by + 8 * u, (1 + r() * 3) * u, 54 * u)
    c.save()
    c.translate(rect.x + rect.w - 80 * u, rect.y + 80 * u)
    c.rotate(0.2)
    starPath(c, 0, 0, 58 * u, 44 * u, 9)
    c.fillStyle = m.acc
    c.fill()
    label(f, 'NEW', 0, 2 * u, 26 * u, m.id === 'noir' ? '#000000' : '#ffffff', { align: 'center' })
    c.restore()
  },
}))

export const ART_A: FrameDef[] = [...scrap, ...vapor, ...comic, ...magazine]
void DISPLAY
