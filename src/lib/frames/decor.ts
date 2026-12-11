import { type FrameCtx, type FrameDef, fillAll, pad, rr, text } from './types'

/* Film strips and slides */
function perforations(f: FrameCtx, color: string, y: number, h: number) {
  const { c, W, u } = f
  const hole = 34 * u
  const gap = 30 * u
  c.fillStyle = color
  for (let x = gap; x < W; x += hole + gap) {
    rr(c, x, y + (h - hole * 0.75) / 2, hole, hole * 0.75, 6 * u)
    c.fill()
  }
}

const FILMS: [string, string, string, string][] = [
  ['Đen cổ điển', '#0b0b0d', '#f1efe6', '#e5b94b'],
  ['Cam ấm', '#2a1608', '#f6dcb4', '#ff9a3d'],
  ['Xanh lạnh', '#0b1a26', '#d6ecfa', '#5fb4ea'],
  ['Than xám', '#1d1f24', '#d9dce2', '#9aa3b2'],
]

const films: FrameDef[] = FILMS.map(([name, bg, hole, ink], i) => ({
  id: `film-${i}`,
  name: `Cuộn phim ${name}`,
  category: 'photo',
  layout: (W, H, u) => pad(W, H, 130 * u, 40 * u, 130 * u, 40 * u, 6 * u),
  back: (f) => {
    fillAll(f, bg)
    perforations(f, hole, 20 * f.u, 90 * f.u)
    perforations(f, hole, f.H - 110 * f.u, 90 * f.u)
  },
  front: (f) => {
    const { H, u } = f
    text(f, f.caption ? f.caption.toUpperCase() : 'ISO 400  ▸ 24', 48 * u, H - 20 * u - 90 * u - 18 * u, 22 * u, ink, {
      font: "'JetBrains Mono', Menlo, monospace",
      maxWidth: f.W - 96 * u,
    })
  },
}))

const slide: FrameDef = {
  id: 'slide-0',
  name: 'Khung slide trắng',
  category: 'photo',
  layout: (W, H, u) => pad(W, H, 100 * u, 100 * u, 100 * u, 100 * u, 4 * u),
  back: (f) => {
    const { c, rect, u } = f
    fillAll(f, '#e9e7e1')
    c.fillStyle = '#fbfaf6'
    c.shadowColor = 'rgba(0,0,0,0.25)'
    c.shadowBlur = 18 * u
    rr(c, 36 * u, 36 * u, f.W - 72 * u, f.H - 72 * u, 12 * u)
    c.fill()
    c.shadowColor = 'transparent'
    c.fillStyle = '#d9d6cc'
    c.fillRect(rect.x - 10 * u, rect.y - 10 * u, rect.w + 20 * u, rect.h + 20 * u)
  },
}

const cine: FrameDef = {
  id: 'cine-0',
  name: 'Letterbox điện ảnh',
  category: 'photo',
  layout: (W, H) => ({ x: 0, y: H * 0.14, w: W, h: H * 0.72, r: 0 }),
  back: (f) => fillAll(f, '#000000'),
  front: (f) => {
    const { H, u } = f
    if (f.caption) text(f, f.caption, f.W / 2, H * 0.93, 34 * u, '#f4f1e8', { align: 'center', font: "'Space Grotesk', sans-serif", maxWidth: f.W - 100 * u })
  },
}

/* Ornate corners */
const ORNATES: [string, string, string][] = [
  ['Vàng hoàng gia', '#14233a', '#d4a437'],
  ['Vàng trên đen', '#0c0c0f', '#e8c872'],
  ['Bạc cổ điển', '#20242c', '#cfd5de'],
  ['Hồng đồng', '#fbf1ec', '#b86a54'],
  ['Xanh ngọc', '#0f2b2a', '#6fd3b8'],
  ['Rượu vang', '#2b0f18', '#e0b25c'],
]

function corner(f: FrameCtx, x: number, y: number, sx: number, sy: number, color: string) {
  const { c, u } = f
  c.save()
  c.translate(x, y)
  c.scale(sx, sy)
  c.strokeStyle = color
  c.fillStyle = color
  c.lineWidth = 5 * u
  c.beginPath()
  c.arc(0, 0, 70 * u, 0, Math.PI / 2)
  c.stroke()
  c.lineWidth = 3 * u
  c.beginPath()
  c.arc(0, 0, 48 * u, 0, Math.PI / 2)
  c.stroke()
  c.beginPath()
  c.arc(14 * u, 14 * u, 9 * u, 0, Math.PI * 2)
  c.fill()
  c.restore()
}

const ornates: FrameDef[] = ORNATES.map(([name, bg, gold], i) => ({
  id: `ornate-${i}`,
  name: `Cổ điển ${name}`,
  category: 'pattern',
  layout: (W, H, u) => pad(W, H, 110 * u, 110 * u, 110 * u, 110 * u),
  back: (f) => {
    const { c, rect, u } = f
    fillAll(f, bg)
    c.strokeStyle = gold
    c.lineWidth = 4 * u
    c.strokeRect(rect.x - 24 * u, rect.y - 24 * u, rect.w + 48 * u, rect.h + 48 * u)
    c.lineWidth = 2 * u
    c.strokeRect(rect.x - 36 * u, rect.y - 36 * u, rect.w + 72 * u, rect.h + 72 * u)
  },
  front: (f) => {
    const { rect, u } = f
    const o = 36 * u
    corner(f, rect.x - o, rect.y - o, 1, 1, gold)
    corner(f, rect.x + rect.w + o, rect.y - o, -1, 1, gold)
    corner(f, rect.x - o, rect.y + rect.h + o, 1, -1, gold)
    corner(f, rect.x + rect.w + o, rect.y + rect.h + o, -1, -1, gold)
  },
}))

/* Tape on paper */
const TAPES: [string, string, string, string][] = [
  ['Bảng cork', '#c89f6b', '#fffbe8', 'rgba(255,240,150,0.78)'],
  ['Bàn gỗ sáng', '#e8dcc8', '#ffffff', 'rgba(255,170,190,0.75)'],
  ['Sổ tay xanh', '#cfe4f3', '#ffffff', 'rgba(170,230,200,0.8)'],
  ['Bảng đen phấn', '#232a2c', '#f6f3ea', 'rgba(255,255,255,0.45)'],
]

const tapes: FrameDef[] = TAPES.map(([name, bg, paper, tape], i) => ({
  id: `tape-${i}`,
  name: `Dán băng keo ${name}`,
  category: 'photo',
  layout: (W, H, u) => pad(W, H, 120 * u, 110 * u, 120 * u, 110 * u),
  back: (f) => {
    const { c, rect, u } = f
    fillAll(f, bg)
    c.save()
    c.shadowColor = 'rgba(0,0,0,0.35)'
    c.shadowBlur = 30 * u
    c.shadowOffsetY = 12 * u
    c.fillStyle = paper
    c.fillRect(rect.x - 26 * u, rect.y - 26 * u, rect.w + 52 * u, rect.h + 52 * u)
    c.restore()
  },
  front: (f) => {
    const { c, rect, u } = f
    const strip = (x: number, y: number, angle: number) => {
      c.save()
      c.translate(x, y)
      c.rotate(angle)
      c.fillStyle = tape
      c.fillRect(-70 * u, -22 * u, 140 * u, 44 * u)
      c.restore()
    }
    strip(rect.x - 10 * u, rect.y - 10 * u, -Math.PI / 4)
    strip(rect.x + rect.w + 10 * u, rect.y - 10 * u, Math.PI / 4)
  },
}))

export const DECOR_FRAMES: FrameDef[] = [...films, slide, cine, ...ornates, ...tapes]
