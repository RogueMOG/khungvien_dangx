import { alpha, fill, halftone, handleOf, hardShadow, label, measure, pals, pill, rand, scallop, seedOf, squiggle, starPath } from './art-kit'
import { type FrameDef, pad, rr } from './types'

/* ---------- Memphis ---------- */
const memphis: FrameDef[] = pals('sunny', 'candy', 'ocean', 'grape').map((p) => ({
  id: `ar-memphis-${p.id}`,
  name: `Memphis ${p.name}`,
  category: 'playful',
  layout: (W, H, u) => pad(W, H, 110 * u, 130 * u, 150 * u, 130 * u, 10 * u),
  back: (f) => {
    const { c, W, H, u, rect } = f
    fill(f, p.bg2)
    const r = rand(seedOf(p.id + 'mem'))
    const cols = [p.a, p.b, p.c, p.ink]
    for (let i = 0; i < 34; i++) {
      const x = r() * W
      const y = r() * H
      if (x > rect.x - 50 * u && x < rect.x + rect.w + 50 * u && y > rect.y - 50 * u && y < rect.y + rect.h + 60 * u) continue
      const s = (22 + r() * 30) * u
      const col = cols[i % 4]
      c.save()
      c.translate(x, y)
      c.rotate(r() * Math.PI)
      c.fillStyle = col
      c.strokeStyle = col
      c.lineWidth = 7 * u
      c.lineCap = 'round'
      c.lineJoin = 'round'
      switch (i % 6) {
        case 0:
          c.beginPath(); c.moveTo(0, -s); c.lineTo(s, s * 0.8); c.lineTo(-s, s * 0.8); c.closePath(); c.stroke()
          break
        case 1:
          c.beginPath(); c.arc(0, 0, s, 0, Math.PI); c.fill()
          break
        case 2:
          c.beginPath(); c.moveTo(-s, 0); c.lineTo(s, 0); c.moveTo(0, -s); c.lineTo(0, s); c.stroke()
          break
        case 3:
          for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { c.beginPath(); c.arc(a * s * 0.7, b * s * 0.7, 4 * u, 0, Math.PI * 2); c.fill() }
          break
        case 4:
          squiggle(c, -s, 0, s * 2.4, s * 0.35, s * 0.6); c.stroke()
          break
        default:
          c.beginPath(); c.arc(0, 0, s * 0.8, 0, Math.PI * 2); c.stroke()
      }
      c.restore()
    }
    hardShadow(c, rect, 18 * u, 18 * u, p.a, 8 * u)
    c.fillStyle = p.paper
    rr(c, rect.x - 8 * u, rect.y - 8 * u, rect.w + 16 * u, rect.h + 16 * u, 16 * u)
    c.fill()
    c.strokeStyle = p.ink
    c.lineWidth = 8 * u
    c.stroke()
  },
  front: (f) => {
    const { c, u, rect } = f
    const h = handleOf(f)
    const w = measure(f, h, 38 * u) + 90 * u
    c.save()
    c.translate(rect.x + rect.w / 2, rect.y + rect.h + 66 * u)
    c.rotate(-0.04)
    pill(f, -w / 2 + 7 * u, -30 * u + 7 * u, w, 60 * u, p.ink)
    pill(f, -w / 2, -30 * u, w, 60 * u, p.c, p.ink, 5 * u)
    label(f, h, 0, 2 * u, 36 * u, p.ink, { align: 'center', max: w - 40 * u })
    c.restore()
    starPath(c, rect.x + rect.w - 10 * u, rect.y - 6 * u, 44 * u, 20 * u, 4)
    c.fillStyle = p.b
    c.fill()
    c.strokeStyle = p.ink
    c.lineWidth = 5 * u
    c.stroke()
  },
}))

/* ---------- Kính mờ (glass) ---------- */
const GLASS = [
  { id: 'aurora', name: 'Cực quang', bg: '#0f2027', blobs: ['#00f5d4', '#9b5de5', '#ff5fa2'] },
  { id: 'sunset', name: 'Hoàng hôn', bg: '#2b0f3a', blobs: ['#ff7a59', '#ffd166', '#ff3ca8'] },
  { id: 'ocean', name: 'Đại dương', bg: '#04142e', blobs: ['#4cc9f0', '#3b82ff', '#06d6a0'] },
  { id: 'mono', name: 'Đơn sắc', bg: '#101114', blobs: ['#ffffff', '#8892a6', '#ffcf33'] },
]

const glass: FrameDef[] = GLASS.map((g) => ({
  id: `ar-glass-${g.id}`,
  name: `Kính mờ ${g.name}`,
  category: 'editorial',
  layout: (W, H, u) => pad(W, H, 130 * u, 150 * u, 160 * u, 150 * u, 24 * u),
  back: (f) => {
    const { c, W, H, u, rect } = f
    fill(f, g.bg)
    const spots: [number, number, number][] = [[0.15, 0.2, 520], [0.85, 0.3, 480], [0.5, 0.95, 560]]
    spots.forEach(([x, y, r], i) => {
      const gr = c.createRadialGradient(W * x, H * y, 0, W * x, H * y, r * u)
      gr.addColorStop(0, alpha(g.blobs[i], i === 0 && g.id === 'mono' ? 0.35 : 0.85))
      gr.addColorStop(1, alpha(g.blobs[i], 0))
      c.fillStyle = gr
      c.fillRect(0, 0, W, H)
    })
    const o = 34 * u
    const sheet = c.createLinearGradient(rect.x, rect.y - o, rect.x + rect.w, rect.y + rect.h + o)
    sheet.addColorStop(0, 'rgba(255,255,255,0.28)')
    sheet.addColorStop(1, 'rgba(255,255,255,0.08)')
    c.save()
    c.shadowColor = 'rgba(0,0,0,0.35)'
    c.shadowBlur = 40 * u
    c.shadowOffsetY = 16 * u
    c.fillStyle = sheet
    rr(c, rect.x - o, rect.y - o, rect.w + o * 2, rect.h + o * 2, rect.r + o)
    c.fill()
    c.restore()
    c.strokeStyle = 'rgba(255,255,255,0.55)'
    c.lineWidth = 3 * u
    rr(c, rect.x - o, rect.y - o, rect.w + o * 2, rect.h + o * 2, rect.r + o)
    c.stroke()
    c.strokeStyle = 'rgba(255,255,255,0.35)'
    c.lineWidth = 2 * u
    rr(c, rect.x - 2 * u, rect.y - 2 * u, rect.w + 4 * u, rect.h + 4 * u, rect.r + 2 * u)
    c.stroke()
    void H
  },
  front: (f) => {
    const { c, W, u, rect } = f
    const h = handleOf(f)
    const w = measure(f, h, 34 * u) + 100 * u
    const y = rect.y + rect.h + 56 * u
    c.save()
    rr(c, W / 2 - w / 2, y, w, 62 * u, 31 * u)
    c.fillStyle = 'rgba(255,255,255,0.18)'
    c.fill()
    c.strokeStyle = 'rgba(255,255,255,0.55)'
    c.lineWidth = 3 * u
    c.stroke()
    c.restore()
    label(f, h, W / 2, y + 32 * u, 34 * u, '#ffffff', { align: 'center', max: w - 50 * u })
    if (f.caption) label(f, f.caption, rect.x - 6 * u, rect.y - 62 * u, 30 * u, 'rgba(255,255,255,0.9)', { weight: 500, max: rect.w })
  },
}))

/* ---------- Vé sự kiện ---------- */
const ticket: FrameDef[] = pals('sunny', 'candy', 'ocean', 'noir').map((p) => {
  const stubW = (u: number) => 250 * u
  return {
    id: `ar-ticket-${p.id}`,
    name: `Vé sự kiện ${p.name}`,
    category: 'retro',
    layout: (W, H, u) => ({ x: 110 * u, y: 176 * u, w: W - 110 * u - 60 * u - stubW(u) - 60 * u - 30 * u, h: H - 326 * u, r: 10 * u }),
    back: (f) => {
      const { c, W, H, u, rect } = f
      fill(f, p.id === 'noir' ? '#0c0c0e' : p.bg)
      const t = { x: 60 * u, y: 80 * u, w: W - 120 * u, h: H - 160 * u, r: 28 * u }
      const px = t.x + t.w - stubW(u)
      hardShadow(c, t, 14 * u, 14 * u, alpha('#000000', 0.45))
      c.fillStyle = p.id === 'noir' ? '#f4f1ea' : p.paper
      rr(c, t.x, t.y, t.w, t.h, t.r)
      c.fill()
      c.save()
      rr(c, t.x, t.y, t.w, t.h, t.r)
      c.clip()
      c.fillStyle = p.id === 'noir' ? '#0c0c0e' : p.bg
      for (const cy of [t.y, t.y + t.h]) {
        c.beginPath()
        c.arc(px, cy, 30 * u, 0, Math.PI * 2)
        c.fill()
      }
      c.fillStyle = p.a
      c.fillRect(px, t.y, stubW(u), t.h)
      c.fillStyle = p.id === 'noir' ? '#0c0c0e' : p.bg
      for (const cy of [t.y, t.y + t.h]) {
        c.beginPath()
        c.arc(px, cy, 30 * u, 0, Math.PI * 2)
        c.fill()
      }
      c.restore()
      c.strokeStyle = '#101010'
      c.lineWidth = 5 * u
      rr(c, t.x, t.y, t.w, t.h, t.r)
      c.stroke()
      c.setLineDash([14 * u, 12 * u])
      c.beginPath()
      c.moveTo(px, t.y + 40 * u)
      c.lineTo(px, t.y + t.h - 40 * u)
      c.stroke()
      c.setLineDash([])
      c.strokeStyle = '#101010'
      c.lineWidth = 4 * u
      c.strokeRect(rect.x, rect.y, rect.w, rect.h)
      const sx = px + stubW(u) / 2
      c.save()
      c.translate(sx, t.y + t.h / 2 - 30 * u)
      c.rotate(-Math.PI / 2)
      label(f, 'ADMIT ONE', 0, 0, 56 * u, '#ffffff', { align: 'center', spacing: 8 * u })
      label(f, handleOf(f), 0, 70 * u, 30 * u, '#ffffff', { align: 'center', font: "'JetBrains Mono', monospace", weight: 500, max: 340 * u })
      c.restore()
      const r = rand(seedOf(p.id + 'tk'))
      c.fillStyle = '#ffffff'
      for (let y = t.y + t.h - 190 * u; y < t.y + t.h - 60 * u; y += 8 * u) c.fillRect(sx - 60 * u, y, (30 + r() * 90) * u, (2 + r() * 3) * u)
      label(f, (f.caption || 'GENERAL ADMISSION').toUpperCase(), rect.x, t.y + 54 * u, 34 * u, '#101010', { spacing: 6 * u, max: rect.w })
      label(f, 'No. 0001', rect.x + rect.w, t.y + t.h - 50 * u, 26 * u, '#101010', { align: 'right', font: "'JetBrains Mono', monospace", weight: 500 })
      void H
    },
  }
})

/* ---------- Hình dạng ---------- */
type Shape = NonNullable<FrameDef['shape']>

const SHAPES: { id: string; name: string; fn: Shape }[] = [
  { id: 'ellipse', name: 'Elip', fn: (c, r, i) => void c.ellipse(r.x + r.w / 2, r.y + r.h / 2, r.w / 2 + i, r.h / 2 + i, 0, 0, Math.PI * 2) },
  {
    id: 'arch',
    name: 'Vòm',
    fn: (c, r, i) => {
      const x0 = r.x - i
      const x1 = r.x + r.w + i
      const y0 = r.y - i
      const y1 = r.y + r.h + i
      const ah = Math.min((y1 - y0) * 0.6, (x1 - x0) / 2)
      c.moveTo(x0, y1)
      c.lineTo(x0, y0 + ah)
      c.ellipse((x0 + x1) / 2, y0 + ah, (x1 - x0) / 2, ah, 0, Math.PI, Math.PI * 2)
      c.lineTo(x1, y1)
      c.closePath()
    },
  },
  {
    id: 'hex',
    name: 'Lục giác',
    fn: (c, r, i) => {
      const x0 = r.x - i
      const x1 = r.x + r.w + i
      const y0 = r.y - i
      const y1 = r.y + r.h + i
      const k = (y1 - y0) * 0.34
      c.moveTo(x0 + k, y0)
      c.lineTo(x1 - k, y0)
      c.lineTo(x1, (y0 + y1) / 2)
      c.lineTo(x1 - k, y1)
      c.lineTo(x0 + k, y1)
      c.lineTo(x0, (y0 + y1) / 2)
      c.closePath()
    },
  },
  {
    id: 'octagon',
    name: 'Bát giác',
    fn: (c, r, i) => {
      const x0 = r.x - i
      const x1 = r.x + r.w + i
      const y0 = r.y - i
      const y1 = r.y + r.h + i
      const k = Math.min(x1 - x0, y1 - y0) * 0.24
      c.moveTo(x0 + k, y0)
      c.lineTo(x1 - k, y0)
      c.lineTo(x1, y0 + k)
      c.lineTo(x1, y1 - k)
      c.lineTo(x1 - k, y1)
      c.lineTo(x0 + k, y1)
      c.lineTo(x0, y1 - k)
      c.lineTo(x0, y0 + k)
      c.closePath()
    },
  },
  { id: 'capsule', name: 'Viên thuốc', fn: (c, r, i) => rr(c, r.x - i, r.y - i, r.w + i * 2, r.h + i * 2, Math.min(r.w, r.h) / 2 + i) },
  { id: 'cloud', name: 'Đám mây', fn: (c, r, i, u) => scallop(c, r, i - 26 * u, 30 * u) },
]

const shapes: FrameDef[] = SHAPES.flatMap((s) =>
  pals('sunny', 'grape').map(
    (p): FrameDef => ({
      id: `ar-shape-${s.id}-${p.id}`,
      name: `${s.name} ${p.name}`,
      category: 'shape',
      shape: s.fn,
      layout: (W, H, u) => pad(W, H, 120 * u, 170 * u, 140 * u, 170 * u, 0),
      back: (f) => {
        const { c, u, rect } = f
        fill(f, p.id === 'grape' ? p.ink : p.bg)
        halftone(f, alpha(p.id === 'grape' ? p.b : p.a, 0.35), 40 * u, 14 * u)
        c.save()
        c.translate(16 * u, 16 * u)
        c.beginPath()
        s.fn(c, rect, 10 * u, u)
        c.fillStyle = p.id === 'grape' ? p.a : p.ink
        c.fill()
        c.restore()
        c.beginPath()
        s.fn(c, rect, 10 * u, u)
        c.fillStyle = p.paper
        c.fill()
        c.lineWidth = 8 * u
        c.strokeStyle = p.ink
        c.lineJoin = 'round'
        c.stroke()
      },
      front: (f) => {
        const { c, W, u, rect } = f
        const h = handleOf(f)
        const w = measure(f, h, 36 * u) + 90 * u
        const y = rect.y + rect.h + 8 * u
        pill(f, W / 2 - w / 2 + 6 * u, y + 6 * u, w, 60 * u, p.ink)
        pill(f, W / 2 - w / 2, y, w, 60 * u, p.id === 'grape' ? p.b : p.a, p.ink, 5 * u)
        label(f, h, W / 2, y + 31 * u, 34 * u, '#ffffff', { align: 'center', max: w - 40 * u })
        c.beginPath()
        s.fn(c, rect, 0, u)
        c.strokeStyle = p.ink
        c.lineWidth = 4 * u
        c.stroke()
      },
    }),
  ),
)

export const ART_D: FrameDef[] = [...memphis, ...glass, ...ticket, ...shapes]
