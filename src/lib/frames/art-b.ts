import { DISPLAY, MONO, alpha, fill, handleOf, label, pals, pill, rand, scallop, seedOf, measure } from './art-kit'
import { type FrameCtx, type FrameDef, pad, rr } from './types'

/* ---------- Máy quay (camcorder viewfinder) ---------- */
const CAMS: { id: string; name: string; ink: string }[] = [
  { id: 'white', name: 'Trắng', ink: '#ffffff' },
  { id: 'green', name: 'Phosphor', ink: '#39ff88' },
  { id: 'amber', name: 'Hổ phách', ink: '#ffb000' },
  { id: 'cyan', name: 'Xanh lơ', ink: '#4ad7ff' },
]

function camOverlay(f: FrameCtx, ink: string) {
  const { c, W, H, u, rect } = f
  const m = 30 * u
  const len = 64 * u
  const x0 = rect.x + m
  const y0 = rect.y + m
  const x1 = rect.x + rect.w - m
  const y1 = rect.y + rect.h - m
  c.save()
  const v = c.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.65)
  v.addColorStop(0, 'rgba(0,0,0,0)')
  v.addColorStop(1, 'rgba(0,0,0,0.45)')
  c.fillStyle = v
  c.fillRect(rect.x, rect.y, rect.w, rect.h)
  c.strokeStyle = ink
  c.lineWidth = 5 * u
  c.beginPath()
  c.moveTo(x0, y0 + len); c.lineTo(x0, y0); c.lineTo(x0 + len, y0)
  c.moveTo(x1 - len, y0); c.lineTo(x1, y0); c.lineTo(x1, y0 + len)
  c.moveTo(x1, y1 - len); c.lineTo(x1, y1); c.lineTo(x1 - len, y1)
  c.moveTo(x0 + len, y1); c.lineTo(x0, y1); c.lineTo(x0, y1 - len)
  c.stroke()
  c.lineWidth = 3 * u
  const cx = rect.x + rect.w / 2
  const cy = rect.y + rect.h / 2
  c.globalAlpha = 0.7
  c.beginPath()
  c.moveTo(cx - 26 * u, cy); c.lineTo(cx + 26 * u, cy)
  c.moveTo(cx, cy - 26 * u); c.lineTo(cx, cy + 26 * u)
  c.stroke()
  c.globalAlpha = 1
  c.fillStyle = '#ff2b2b'
  c.beginPath()
  c.arc(x0 + 30 * u, y0 + 40 * u, 13 * u, 0, Math.PI * 2)
  c.fill()
  label(f, 'REC', x0 + 56 * u, y0 + 41 * u, 34 * u, ink, { font: MONO })
  label(f, '00:00:24:12', x1 - 120 * u, y0 + 41 * u, 30 * u, ink, { font: MONO, weight: 500, align: 'right' })
  c.strokeStyle = ink
  c.lineWidth = 4 * u
  c.strokeRect(x1 - 92 * u, y0 + 25 * u, 72 * u, 32 * u)
  c.fillStyle = ink
  c.fillRect(x1 - 20 * u, y0 + 33 * u, 7 * u, 16 * u)
  for (let i = 0; i < 3; i++) c.fillRect(x1 - 86 * u + i * 22 * u, y0 + 31 * u, 16 * u, 20 * u)
  c.beginPath()
  c.moveTo(x0 + 8 * u, y1 - 56 * u)
  c.lineTo(x0 + 8 * u, y1 - 18 * u)
  c.lineTo(x0 + 38 * u, y1 - 37 * u)
  c.closePath()
  c.fill()
  label(f, 'PLAY', x0 + 54 * u, y1 - 37 * u, 30 * u, ink, { font: MONO })
  label(f, handleOf(f), W / 2, y1 - 36 * u, 30 * u, ink, { font: MONO, weight: 500, align: 'center', max: rect.w * 0.4 })
  c.lineWidth = 3 * u
  c.strokeRect(x1 - 80 * u, y1 - 58 * u, 80 * u, 42 * u)
  label(f, 'HD', x1 - 40 * u, y1 - 36 * u, 26 * u, ink, { font: MONO, align: 'center' })
  c.fillStyle = 'rgba(0,0,0,0.10)'
  for (let y = 0; y < H; y += 5 * u) c.fillRect(0, y, W, 2 * u)
  c.restore()
}

const cams: FrameDef[] = CAMS.map((k) => ({
  id: `ar-cam-${k.id}`,
  name: `Máy quay ${k.name}`,
  category: 'retro',
  layout: (W, H, u) => pad(W, H, 34 * u, 34 * u, 34 * u, 34 * u, 10 * u),
  back: (f) => fill(f, '#050505'),
  front: (f) => camOverlay(f, k.ink),
}))

/* ---------- Tem bưu chính ---------- */
const STAMPS: { id: string; name: string; bg: string; ink: string }[] = [
  { id: 'cream', name: 'Đỏ kem', bg: '#d9cbb0', ink: '#8a2a1f' },
  { id: 'ocean', name: 'Xanh biển', bg: '#bfe3f5', ink: '#0b3d75' },
  { id: 'mint', name: 'Xanh lá', bg: '#cdeedd', ink: '#0f5a3d' },
  { id: 'grape', name: 'Tím', bg: '#d9ccf5', ink: '#3b1f7a' },
]

const stamps: FrameDef[] = STAMPS.map((s) => {
  const margins = (u: number) => ({ t: 58 * u, b: 128 * u, l: 58 * u })
  return {
    id: `ar-stamp-${s.id}`,
    name: `Tem thư ${s.name}`,
    category: 'retro',
    layout: (W, H, u) => pad(W, H, 130 * u, 150 * u, 210 * u, 150 * u, 0),
    back: (f) => {
      const { c, u, rect } = f
      fill(f, s.bg)
      const m = margins(u)
      const px = rect.x - m.l
      const py = rect.y - m.t
      const pw = rect.w + m.l * 2
      const ph = rect.h + m.t + m.b
      c.save()
      c.shadowColor = 'rgba(0,0,0,0.3)'
      c.shadowBlur = 22 * u
      c.shadowOffsetY = 10 * u
      c.fillStyle = '#fffdf5'
      c.fillRect(px, py, pw, ph)
      c.restore()
      c.fillStyle = s.bg
      const hole = (x: number, y: number) => {
        c.beginPath()
        c.arc(x, y, 12 * u, 0, Math.PI * 2)
        c.fill()
      }
      const nx = Math.floor(pw / (40 * u))
      const ny = Math.floor(ph / (40 * u))
      for (let i = 0; i < nx; i++) {
        const x = px + (pw / nx) * (i + 0.5)
        hole(x, py)
        hole(x, py + ph)
      }
      for (let j = 0; j < ny; j++) {
        const y = py + (ph / ny) * (j + 0.5)
        hole(px, y)
        hole(px + pw, y)
      }
      c.strokeStyle = s.ink
      c.lineWidth = 3 * u
      c.strokeRect(px + 26 * u, py + 26 * u, pw - 52 * u, ph - 52 * u)
      label(f, handleOf(f).toUpperCase(), rect.x, rect.y + rect.h + 66 * u, 36 * u, s.ink, { max: rect.w * 0.55 })
      label(f, (f.caption || 'AIR MAIL').toUpperCase(), rect.x + rect.w, rect.y + rect.h + 66 * u, 36 * u, s.ink, { align: 'right', max: rect.w * 0.4, spacing: 4 * u })
    },
    front: (f) => {
      const { c, u, rect } = f
      const cx = rect.x + rect.w + 40 * u
      const cy = rect.y + 20 * u
      c.save()
      c.globalAlpha = 0.55
      c.strokeStyle = '#2b2b2b'
      c.fillStyle = '#2b2b2b'
      c.lineWidth = 5 * u
      for (const r of [96 * u, 74 * u]) {
        c.beginPath()
        c.arc(cx, cy, r, 0, Math.PI * 2)
        c.stroke()
      }
      for (let i = 0; i < 5; i++) {
        c.beginPath()
        c.moveTo(cx - 100 * u, cy - 40 * u + i * 20 * u)
        c.bezierCurveTo(cx - 170 * u, cy - 60 * u + i * 20 * u, cx - 230 * u, cy - 20 * u + i * 20 * u, cx - 330 * u, cy - 40 * u + i * 20 * u)
        c.stroke()
      }
      label(f, 'FRAMEY', cx, cy - 4 * u, 22 * u, '#2b2b2b', { align: 'center' })
      label(f, 'POST', cx, cy + 22 * u, 22 * u, '#2b2b2b', { align: 'center' })
      c.restore()
    },
  }
})

/* ---------- Bản vẽ kỹ thuật ---------- */
const PRINTS: { id: string; name: string; bg: string; line: string }[] = [
  { id: 'blue', name: 'Xanh dương', bg: '#0d3b8c', line: '#e6f0ff' },
  { id: 'chalk', name: 'Bảng phấn', bg: '#1d3b2f', line: '#f3f1e7' },
  { id: 'graphite', name: 'Giấy trắng', bg: '#f4f4f0', line: '#1f4fbf' },
  { id: 'sepia', name: 'Sepia', bg: '#e9dcc0', line: '#5a3a1e' },
]

function arrowLine(c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, s: number) {
  const a = Math.atan2(y1 - y0, x1 - x0)
  c.beginPath()
  c.moveTo(x0, y0)
  c.lineTo(x1, y1)
  for (const [x, y, dir] of [[x0, y0, 1], [x1, y1, -1]] as const) {
    c.moveTo(x, y)
    c.lineTo(x + dir * Math.cos(a - 0.4) * s, y + dir * Math.sin(a - 0.4) * s)
    c.moveTo(x, y)
    c.lineTo(x + dir * Math.cos(a + 0.4) * s, y + dir * Math.sin(a + 0.4) * s)
  }
  c.stroke()
}

const prints: FrameDef[] = PRINTS.map((p) => ({
  id: `ar-print-${p.id}`,
  name: `Bản vẽ ${p.name}`,
  category: 'editorial',
  layout: (W, H, u) => pad(W, H, 150 * u, 130 * u, 200 * u, 190 * u, 0),
  back: (f) => {
    const { c, W, H, u, rect } = f
    fill(f, p.bg)
    c.save()
    c.strokeStyle = alpha(p.line, 0.12)
    c.lineWidth = 1.5 * u
    c.beginPath()
    for (let x = 0; x < W; x += 24 * u) { c.moveTo(x, 0); c.lineTo(x, H) }
    for (let y = 0; y < H; y += 24 * u) { c.moveTo(0, y); c.lineTo(W, y) }
    c.stroke()
    c.strokeStyle = alpha(p.line, 0.28)
    c.lineWidth = 2 * u
    c.beginPath()
    for (let x = 0; x < W; x += 120 * u) { c.moveTo(x, 0); c.lineTo(x, H) }
    for (let y = 0; y < H; y += 120 * u) { c.moveTo(0, y); c.lineTo(W, y) }
    c.stroke()
    c.strokeStyle = p.line
    c.lineWidth = 3 * u
    c.strokeRect(24 * u, 24 * u, W - 48 * u, H - 48 * u)
    c.lineWidth = 1.5 * u
    c.strokeRect(34 * u, 34 * u, W - 68 * u, H - 68 * u)
    c.fillStyle = p.bg
    c.fillRect(rect.x - 6 * u, rect.y - 6 * u, rect.w + 12 * u, rect.h + 12 * u)
    c.strokeStyle = p.line
    c.lineWidth = 3 * u
    c.strokeRect(rect.x - 6 * u, rect.y - 6 * u, rect.w + 12 * u, rect.h + 12 * u)
    arrowLine(c, rect.x, rect.y - 56 * u, rect.x + rect.w, rect.y - 56 * u, 18 * u)
    arrowLine(c, rect.x - 56 * u, rect.y, rect.x - 56 * u, rect.y + rect.h, 18 * u)
    c.beginPath()
    for (const x of [rect.x, rect.x + rect.w]) { c.moveTo(x, rect.y - 70 * u); c.lineTo(x, rect.y - 12 * u) }
    for (const y of [rect.y, rect.y + rect.h]) { c.moveTo(rect.x - 70 * u, y); c.lineTo(rect.x - 12 * u, y) }
    c.stroke()
    const tw = `${Math.round(rect.w)} px`
    const th = `${Math.round(rect.h)} px`
    c.fillStyle = p.bg
    c.fillRect(rect.x + rect.w / 2 - 70 * u, rect.y - 76 * u, 140 * u, 40 * u)
    label(f, tw, rect.x + rect.w / 2, rect.y - 55 * u, 28 * u, p.line, { font: MONO, align: 'center', weight: 500 })
    c.save()
    c.translate(rect.x - 56 * u, rect.y + rect.h / 2)
    c.rotate(-Math.PI / 2)
    c.fillStyle = p.bg
    c.fillRect(-70 * u, -20 * u, 140 * u, 40 * u)
    label(f, th, 0, 1 * u, 28 * u, p.line, { font: MONO, align: 'center', weight: 500 })
    c.restore()
    const bw = 520 * u
    const bh = 120 * u
    const bx = W - 60 * u - bw
    const by = H - 60 * u - bh
    c.fillStyle = p.bg
    c.fillRect(bx, by, bw, bh)
    c.lineWidth = 3 * u
    c.strokeRect(bx, by, bw, bh)
    c.beginPath()
    c.moveTo(bx, by + bh / 2); c.lineTo(bx + bw, by + bh / 2)
    c.moveTo(bx + bw * 0.55, by + bh / 2); c.lineTo(bx + bw * 0.55, by + bh)
    c.stroke()
    label(f, `DRAWN BY  ${handleOf(f)}`, bx + 20 * u, by + bh * 0.25, 28 * u, p.line, { font: MONO, weight: 500, max: bw - 40 * u })
    label(f, 'SCALE 1:1', bx + 20 * u, by + bh * 0.75, 26 * u, p.line, { font: MONO, weight: 500 })
    label(f, 'SHEET 01/01', bx + bw * 0.55 + 20 * u, by + bh * 0.75, 26 * u, p.line, { font: MONO, weight: 500 })
    label(f, (f.caption || 'FRAME DETAIL').toUpperCase(), 70 * u, H - 100 * u, 34 * u, p.line, { font: DISPLAY, max: bx - 120 * u })
    c.restore()
  },
}))

/* ---------- Hoa & mây ---------- */
function flower(c: CanvasRenderingContext2D, x: number, y: number, s: number, petal: string, centre: string, ink: string) {
  c.save()
  c.lineWidth = s * 0.08
  c.strokeStyle = ink
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2
    c.beginPath()
    c.arc(x + Math.cos(a) * s * 0.62, y + Math.sin(a) * s * 0.62, s * 0.46, 0, Math.PI * 2)
    c.fillStyle = petal
    c.fill()
    c.stroke()
  }
  c.beginPath()
  c.arc(x, y, s * 0.36, 0, Math.PI * 2)
  c.fillStyle = centre
  c.fill()
  c.stroke()
  c.restore()
}

function leaf(c: CanvasRenderingContext2D, x: number, y: number, s: number, a: number, color: string, ink: string) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  c.beginPath()
  c.ellipse(s * 0.6, 0, s, s * 0.42, 0, 0, Math.PI * 2)
  c.fillStyle = color
  c.fill()
  c.lineWidth = s * 0.1
  c.strokeStyle = ink
  c.stroke()
  c.restore()
}

const clouds: FrameDef[] = pals('candy', 'mint', 'ocean', 'coral').map((p) => ({
  id: `ar-cloud-${p.id}`,
  name: `Hoa & mây ${p.name}`,
  category: 'playful',
  layout: (W, H, u) => pad(W, H, 150 * u, 170 * u, 170 * u, 170 * u, 16 * u),
  back: (f) => {
    const { c, W, H, u, rect } = f
    fill(f, p.bg2)
    c.fillStyle = alpha(p.bg, 0.55)
    for (const [x, y, r] of [[0.05, 0.1, 260], [0.95, 0.9, 300], [0.92, 0.08, 180], [0.06, 0.92, 200]] as const) {
      c.beginPath()
      c.arc(W * x, H * y, r * u, 0, Math.PI * 2)
      c.fill()
    }
    c.save()
    c.shadowColor = 'rgba(0,0,0,0.22)'
    c.shadowBlur = 24 * u
    c.shadowOffsetY = 10 * u
    c.beginPath()
    scallop(c, rect, 34 * u, 30 * u)
    c.fillStyle = p.paper
    c.fill()
    c.restore()
    c.beginPath()
    scallop(c, rect, 34 * u, 30 * u)
    c.strokeStyle = p.ink
    c.lineWidth = 5 * u
    c.stroke()
    rr(c, rect.x - 4 * u, rect.y - 4 * u, rect.w + 8 * u, rect.h + 8 * u, 18 * u)
    c.strokeStyle = alpha(p.ink, 0.25)
    c.lineWidth = 3 * u
    c.stroke()
  },
  front: (f) => {
    const { c, W, H, u, rect } = f
    const r = rand(seedOf(p.id))
    const spots: [number, number, number][] = [
      [rect.x - 20 * u, rect.y - 20 * u, 1],
      [rect.x + rect.w + 20 * u, rect.y - 10 * u, -1],
      [rect.x - 10 * u, rect.y + rect.h + 20 * u, 1],
    ]
    spots.forEach(([x, y, d], i) => {
      leaf(c, x, y, 54 * u, d > 0 ? -2.4 : -0.7, p.c, p.ink)
      leaf(c, x, y, 46 * u, d > 0 ? 2.4 + r() * 0.3 : 0.7, p.c, p.ink)
      flower(c, x, y, (46 - i * 4) * u, i % 2 ? p.b : p.a, p.paper, p.ink)
    })
    flower(c, rect.x + rect.w - 140 * u, rect.y + rect.h + 62 * u, 26 * u, p.b, p.paper, p.ink)
    const h = handleOf(f)
    const w = measure(f, h, 36 * u) + 80 * u
    pill(f, W / 2 - w / 2 + 6 * u, rect.y + rect.h + 40 * u + 6 * u, w, 58 * u, p.ink)
    pill(f, W / 2 - w / 2, rect.y + rect.h + 40 * u, w, 58 * u, p.a, p.ink, 4 * u)
    label(f, h, W / 2, rect.y + rect.h + 70 * u, 34 * u, '#ffffff', { align: 'center', max: w - 40 * u })
    void H
  },
}))

export const ART_B: FrameDef[] = [...cams, ...stamps, ...prints, ...clouds]
