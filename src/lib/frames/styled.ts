import { type FrameCtx, type FrameDef, fillAll, pad, strokeRR, text } from './types'

/* Polaroid and film-like papers */
const PAPERS: [string, string, string, string][] = [
  ['Trắng', '#ffffff', '#2a2f38', '#e4e6ea'],
  ['Kem', '#f7f0df', '#4a3f2c', '#e6dcc0'],
  ['Đen', '#16181d', '#e9ebef', '#2a2d35'],
  ['Kraft', '#cfb792', '#3a2b17', '#b99f78'],
  ['Hồng', '#fbe4ea', '#7a2b43', '#f0c4d0'],
  ['Xanh bạc hà', '#dcf3ea', '#1f5b46', '#bfe3d3'],
]

const polaroids: FrameDef[] = PAPERS.map(([name, paper, ink, edge], i) => ({
  id: `polaroid-${i}`,
  name: `Polaroid ${name}`,
  category: 'photo',
  layout: (W, H, u) => pad(W, H, 56 * u, 56 * u, 190 * u, 56 * u),
  back: (f) => {
    fillAll(f, paper)
    strokeRR(f, 0, edge, 3 * f.u, 0)
  },
  front: (f) => {
    if (!f.caption) return
    const { rect, u } = f
    text(f, f.caption, f.W / 2, rect.y + rect.h + 95 * u, 54 * u, ink, {
      align: 'center',
      font: "'Space Grotesk', sans-serif",
      italic: true,
      maxWidth: f.W - 140 * u,
    })
  },
}))

/* Neon glow */
const NEONS: [string, string][] = [
  ['Hồng', '#ff3cac'],
  ['Xanh lơ', '#2de2e6'],
  ['Lục', '#39ff88'],
  ['Vàng', '#ffe44d'],
  ['Cam', '#ff8a3d'],
  ['Tím', '#b46bff'],
  ['Đỏ', '#ff3b4e'],
  ['Xanh dương', '#3d8bff'],
]

const neons: FrameDef[] = NEONS.map(([name, color], i) => ({
  id: `neon-${i}`,
  name: `Neon ${name}`,
  category: 'neon',
  layout: (W, H, u) => pad(W, H, 76 * u, 76 * u, 76 * u, 76 * u, 14 * u),
  back: (f) => {
    const { c, u } = f
    fillAll(f, '#080a12')
    c.save()
    c.shadowColor = color
    c.shadowBlur = 36 * u
    strokeRR(f, 18 * u, color, 7 * u, 24 * u)
    strokeRR(f, 18 * u, color, 7 * u, 24 * u)
    c.restore()
    c.save()
    c.shadowColor = color
    c.shadowBlur = 14 * u
    strokeRR(f, 18 * u, '#ffffff', 2.5 * u, 24 * u)
    c.restore()
  },
}))

/* Dashed and dotted */
const DASHES: [string, string, string, 'dash' | 'dot' | 'long'][] = [
  ['Nét đứt trên kem', '#f6efe0', '#122d45', 'dash'],
  ['Nét đứt trên đen', '#101216', '#f2f2f2', 'dash'],
  ['Chấm tròn hồng', '#fbe4ea', '#c8607a', 'dot'],
  ['Chấm tròn xanh', '#e6f1fa', '#1061a6', 'dot'],
  ['Đứt dài vàng', '#171b24', '#e8c872', 'long'],
  ['Đứt dài lục', '#eef3ea', '#2f6b4f', 'long'],
]

const dashes: FrameDef[] = DASHES.map(([name, bg, line, kind]) => ({
  id: `dash-${name}`,
  name,
  category: 'pattern',
  layout: (W, H, u) => pad(W, H, 84 * u, 84 * u, 84 * u, 84 * u),
  back: (f) => {
    const { c, u } = f
    fillAll(f, bg)
    c.save()
    c.lineCap = kind === 'dot' ? 'round' : 'butt'
    const dash = kind === 'dot' ? [0.1, 22 * u] : kind === 'dash' ? [18 * u, 12 * u] : [60 * u, 22 * u]
    strokeRR(f, 30 * u, line, kind === 'dot' ? 10 * u : 5 * u, 6 * u, dash)
    c.restore()
  },
}))

/* Corner brackets */
const BRACKETS: [string, string, string][] = [
  ['Trắng trên đen', '#0d0f14', '#ffffff'],
  ['Cam kỹ thuật', '#15171c', '#ff7a1a'],
  ['Xanh ngắm', '#0d1b2f', '#7cc4ff'],
  ['Đen trên trắng', '#ffffff', '#111418'],
  ['Đỏ trên kem', '#f6efe0', '#b3243a'],
  ['Lục terminal', '#06100a', '#39ff88'],
]

function brackets(f: FrameCtx, color: string) {
  const { c, rect, u } = f
  const o = 26 * u
  const len = 90 * u
  const x0 = rect.x - o
  const y0 = rect.y - o
  const x1 = rect.x + rect.w + o
  const y1 = rect.y + rect.h + o
  c.save()
  c.strokeStyle = color
  c.lineWidth = 9 * u
  c.lineCap = 'square'
  c.beginPath()
  c.moveTo(x0, y0 + len); c.lineTo(x0, y0); c.lineTo(x0 + len, y0)
  c.moveTo(x1 - len, y0); c.lineTo(x1, y0); c.lineTo(x1, y0 + len)
  c.moveTo(x1, y1 - len); c.lineTo(x1, y1); c.lineTo(x1 - len, y1)
  c.moveTo(x0 + len, y1); c.lineTo(x0, y1); c.lineTo(x0, y1 - len)
  c.stroke()
  c.restore()
}

const bracketFrames: FrameDef[] = BRACKETS.map(([name, bg, color]) => ({
  id: `bracket-${name}`,
  name: `Ngắm ${name}`,
  category: 'pattern',
  layout: (W, H, u) => pad(W, H, 84 * u, 84 * u, 84 * u, 84 * u),
  back: (f) => {
    fillAll(f, bg)
    brackets(f, color)
  },
}))

/* Patterned backdrops */
type PatternKind = 'stripes' | 'checker' | 'dots' | 'grid' | 'diag' | 'zigzag'
const PATTERNS: [string, PatternKind, string, string][] = [
  ['Sọc ngang hồng', 'stripes', '#f9d5e0', '#fdeef3'],
  ['Ca-rô đen trắng', 'checker', '#111418', '#f3f3f3'],
  ['Chấm bi kem', 'dots', '#f6efe0', '#d4a437'],
  ['Lưới bản vẽ', 'grid', '#0d1b2f', '#2b4a73'],
  ['Chéo xanh', 'diag', '#dbeafe', '#93c5fd'],
  ['Zigzag cam', 'zigzag', '#fff1e0', '#ff9a3d'],
  ['Sọc đêm', 'stripes', '#171b24', '#222836'],
  ['Chấm bi mint', 'dots', '#dff5ec', '#4fb894'],
  ['Ca-rô picnic', 'checker', '#fde2e2', '#ffffff'],
  ['Lưới giấy', 'grid', '#fbfaf5', '#d7d4c4'],
]

function paintPattern(f: FrameCtx, kind: PatternKind, a: string, b: string) {
  const { c, W, H, u } = f
  const s = 56 * u
  fillAll(f, a)
  c.save()
  c.fillStyle = b
  c.strokeStyle = b
  if (kind === 'stripes') {
    for (let y = 0; y < H; y += s * 1.4) c.fillRect(0, y, W, s * 0.7)
  } else if (kind === 'checker') {
    for (let y = 0, r = 0; y < H; y += s, r++) for (let x = (r % 2) * s; x < W; x += s * 2) c.fillRect(x, y, s, s)
  } else if (kind === 'dots') {
    for (let y = s / 2, r = 0; y < H + s; y += s, r++) {
      for (let x = (r % 2) * (s / 2); x < W + s; x += s) {
        c.beginPath()
        c.arc(x, y, 8 * u, 0, Math.PI * 2)
        c.fill()
      }
    }
  } else if (kind === 'grid') {
    c.lineWidth = 2 * u
    c.beginPath()
    for (let x = 0; x < W; x += s) { c.moveTo(x, 0); c.lineTo(x, H) }
    for (let y = 0; y < H; y += s) { c.moveTo(0, y); c.lineTo(W, y) }
    c.stroke()
  } else if (kind === 'diag') {
    c.lineWidth = 16 * u
    c.beginPath()
    for (let k = -H; k < W; k += s) { c.moveTo(k, H); c.lineTo(k + H, 0) }
    c.stroke()
  } else {
    c.lineWidth = 8 * u
    c.lineJoin = 'round'
    for (let y = s; y < H + s; y += s * 1.3) {
      c.beginPath()
      for (let x = 0, k = 0; x <= W + s; x += s / 2, k++) {
        const yy = y + (k % 2 ? -s / 4 : s / 4)
        if (k === 0) c.moveTo(x, yy)
        else c.lineTo(x, yy)
      }
      c.stroke()
    }
  }
  c.restore()
}

const patterns: FrameDef[] = PATTERNS.map(([name, kind, a, b]) => ({
  id: `pattern-${name}`,
  name,
  category: 'pattern',
  layout: (W, H, u) => pad(W, H, 100 * u, 100 * u, 100 * u, 100 * u, 6 * u),
  back: (f) => {
    paintPattern(f, kind, a, b)
    const { c, rect, u } = f
    c.save()
    c.fillStyle = '#ffffff'
    c.shadowColor = 'rgba(0,0,0,0.25)'
    c.shadowBlur = 24 * u
    c.fillRect(rect.x - 16 * u, rect.y - 16 * u, rect.w + 32 * u, rect.h + 32 * u)
    c.restore()
  },
}))

export const STYLED_FRAMES: FrameDef[] = [...polaroids, ...neons, ...dashes, ...bracketFrames, ...patterns]
