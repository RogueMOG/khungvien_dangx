import { type FrameCtx, type FrameDef, fillAll, linearBg, pad, rr, text } from './types'

const MONO = "'JetBrains Mono', Menlo, monospace"

function card(f: FrameCtx, x: number, y: number, w: number, h: number, r: number, fill: string, shadow = true) {
  const { c, u } = f
  c.save()
  if (shadow) {
    c.shadowColor = 'rgba(0,0,0,0.3)'
    c.shadowBlur = 50 * u
    c.shadowOffsetY = 20 * u
  }
  c.fillStyle = fill
  rr(c, x, y, w, h, r)
  c.fill()
  c.restore()
}

function dot(f: FrameCtx, x: number, y: number, r: number, color: string) {
  f.c.fillStyle = color
  f.c.beginPath()
  f.c.arc(x, y, r, 0, Math.PI * 2)
  f.c.fill()
}

/* Browser windows */
interface BrowserStyle {
  name: string
  from: string
  to: string
  cardBg: string
  bar: string
  pill: string
  ink: string
  lights: boolean
}

const BROWSERS: BrowserStyle[] = [
  { name: 'Sáng', from: '#dbe7f5', to: '#f5eadb', cardBg: '#ffffff', bar: '#eef0f4', pill: '#ffffff', ink: '#4a5565', lights: true },
  { name: 'Tối', from: '#0d1b2f', to: '#1a2a44', cardBg: '#161b26', bar: '#1f2533', pill: '#0f131c', ink: '#9aa6bb', lights: true },
  { name: 'Hoàng hôn', from: '#ff9a6b', to: '#c850c0', cardBg: '#ffffff', bar: '#f4eef7', pill: '#ffffff', ink: '#6b4a7a', lights: true },
  { name: 'Bạc hà', from: '#bfe9d6', to: '#a9d2f2', cardBg: '#fbfffd', bar: '#e5f4ee', pill: '#ffffff', ink: '#2f6b4f', lights: true },
  { name: 'Tối giản', from: '#f3f3f6', to: '#e7e7ee', cardBg: '#ffffff', bar: '#ffffff', pill: '#f3f3f6', ink: '#7b8190', lights: false },
  { name: 'Đêm tím', from: '#2b1a4f', to: '#14111f', cardBg: '#1e1833', bar: '#2a2147', pill: '#150f26', ink: '#b9a8ee', lights: true },
]

const browsers: FrameDef[] = BROWSERS.map((s, i) => ({
  id: `browser-${i}`,
  name: `Trình duyệt ${s.name}`,
  category: 'mockup',
  layout: (W, H, u) => {
    const m = 70 * u
    const bar = 92 * u
    const p = 14 * u
    return { x: m + p, y: m + bar, w: W - 2 * (m + p), h: H - m - bar - m - p, r: 6 * u }
  },
  back: (f) => {
    const { W, H, u } = f
    const m = 70 * u
    const bar = 92 * u
    fillAll(f, linearBg(f, s.from, s.to, 135))
    card(f, m, m, W - 2 * m, H - 2 * m, 22 * u, s.cardBg)
    f.c.save()
    rr(f.c, m, m, W - 2 * m, bar, 22 * u)
    f.c.clip()
    f.c.fillStyle = s.bar
    f.c.fillRect(m, m, W - 2 * m, bar)
    f.c.restore()
    const cy = m + bar / 2
    if (s.lights) {
      dot(f, m + 40 * u, cy, 10 * u, '#ff5f57')
      dot(f, m + 72 * u, cy, 10 * u, '#febc2e')
      dot(f, m + 104 * u, cy, 10 * u, '#28c840')
    }
    const px = m + (s.lights ? 150 : 40) * u
    const pw = W - m - px - 40 * u
    f.c.fillStyle = s.pill
    rr(f.c, px, cy - 24 * u, pw, 48 * u, 24 * u)
    f.c.fill()
    text(f, f.caption || 'framey.app/post', px + 28 * u, cy, 24 * u, s.ink, { font: MONO, maxWidth: pw - 56 * u })
  },
}))

/* Phones */
const PHONES: [string, string, string, string][] = [
  ['Đen', '#0b0c10', '#dbe7f5', '#f5eadb'],
  ['Bạc', '#c9ced6', '#14233a', '#1a3a5c'],
  ['Vàng hồng', '#e8c9b4', '#fbe4ea', '#d8cdf6'],
]

const phones: FrameDef[] = PHONES.map(([name, body, from, to], i) => ({
  id: `phone-${i}`,
  name: `Điện thoại ${name}`,
  category: 'mockup',
  layout: (W, H, u) => pad(W, H, 92 * u, 92 * u, 92 * u, 92 * u, 56 * u),
  back: (f) => {
    const { rect, u } = f
    fillAll(f, linearBg(f, from, to, 135))
    card(f, rect.x - 30 * u, rect.y - 30 * u, rect.w + 60 * u, rect.h + 60 * u, 84 * u, body)
  },
  front: (f) => {
    const { c, rect, u } = f
    c.fillStyle = '#05060a'
    rr(c, f.W / 2 - 70 * u, rect.y + 16 * u, 140 * u, 36 * u, 18 * u)
    c.fill()
  },
}))

/* Terminals and retro windows */
interface RetroStyle {
  id: string
  name: string
  bg: string
  title: string
  titleInk: string
  body: string
  label: string
  r: number
}

const RETROS: RetroStyle[] = [
  { id: 'term-green', name: 'Terminal xanh lá', bg: '#06100a', title: '#102418', titleInk: '#39ff88', body: '#08140d', label: 'photo.png', r: 18 },
  { id: 'term-amber', name: 'Terminal hổ phách', bg: '#120d04', title: '#241a08', titleInk: '#ffb000', body: '#150f05', label: 'photo.png', r: 18 },
  { id: 'win95', name: 'Cửa sổ Win 95', bg: '#c0c0c0', title: '#000080', titleInk: '#ffffff', body: '#c0c0c0', label: 'Photo.bmp', r: 0 },
  { id: 'mac-classic', name: 'Mac cổ điển', bg: '#ffffff', title: '#e8e8e8', titleInk: '#000000', body: '#ffffff', label: 'Untitled', r: 0 },
]

const retros: FrameDef[] = RETROS.map((s) => ({
  id: s.id,
  name: s.name,
  category: 'mockup',
  layout: (W, H, u) => {
    const m = 60 * u
    const bar = 70 * u
    return { x: m + 16 * u, y: m + bar, w: W - 2 * (m + 16 * u), h: H - m - bar - m - 16 * u, r: 0 }
  },
  back: (f) => {
    const { c, W, H, u } = f
    const m = 60 * u
    const bar = 70 * u
    fillAll(f, s.id.startsWith('term') ? '#030504' : '#008080')
    c.save()
    c.shadowColor = s.id.startsWith('term') ? s.titleInk : 'rgba(0,0,0,0.5)'
    c.shadowBlur = s.id.startsWith('term') ? 30 * u : 0
    c.shadowOffsetX = s.id.startsWith('term') ? 0 : 14 * u
    c.shadowOffsetY = s.id.startsWith('term') ? 0 : 14 * u
    c.fillStyle = s.body
    rr(c, m, m, W - 2 * m, H - 2 * m, s.r * u)
    c.fill()
    c.restore()
    c.fillStyle = s.title
    c.fillRect(m, m, W - 2 * m, bar)
    if (s.id === 'win95' || s.id === 'mac-classic') {
      c.strokeStyle = '#000000'
      c.lineWidth = 3 * u
      c.strokeRect(m, m, W - 2 * m, H - 2 * m)
    }
    text(f, f.caption ? `> ${f.caption}` : `~/${s.label}`, m + 28 * u, m + bar / 2, 30 * u, s.titleInk, {
      font: s.id.startsWith('term') ? MONO : "'DM Sans', sans-serif",
      weight: 700,
      maxWidth: W - 2 * m - 150 * u,
    })
    text(f, s.id === 'win95' ? '_ □ x' : '- □ x', W - m - 28 * u, m + bar / 2, 28 * u, s.titleInk, { align: 'right', font: MONO })
  },
}))

/* Social post cards */
interface SocialStyle {
  id: string
  name: string
  bg: string
  edge: string
  ink: string
  head: boolean
}

const SOCIALS: SocialStyle[] = [
  { id: 'x-dark', name: 'Thẻ X tối', bg: '#000000', edge: '#2f3336', ink: '#e7e9ea', head: false },
  { id: 'x-light', name: 'Thẻ X sáng', bg: '#ffffff', edge: '#cfd9de', ink: '#0f1419', head: false },
  { id: 'forum-dark', name: 'Diễn đàn tối', bg: '#14171f', edge: '#262b38', ink: '#d8dde8', head: true },
  { id: 'forum-light', name: 'Diễn đàn sáng', bg: '#f4f5f8', edge: '#dcdfe8', ink: '#2a2f3a', head: true },
]

const socials: FrameDef[] = SOCIALS.map((s) => ({
  id: s.id,
  name: s.name,
  category: 'social',
  layout: (W, H, u) => {
    const top = (s.head ? 118 : 34) * u
    return { x: 34 * u, y: top, w: W - 68 * u, h: H - top - 34 * u, r: 28 * u }
  },
  back: (f) => {
    const { c, W, u, rect } = f
    fillAll(f, s.bg)
    c.strokeStyle = s.edge
    c.lineWidth = 3 * u
    c.strokeRect(1.5 * u, 1.5 * u, W - 3 * u, f.H - 3 * u)
    if (s.head) {
      c.fillStyle = s.edge
      c.fillRect(0, 0, W, 4 * u)
      dot(f, 62 * u, 59 * u, 22 * u, '#1061a6')
      text(f, f.caption || 'Chủ đề mới', 104 * u, 59 * u, 34 * u, s.ink, { weight: 700, maxWidth: W - 160 * u })
    }
    c.strokeStyle = s.edge
    c.lineWidth = 3 * u
    rr(c, rect.x - 1.5 * u, rect.y - 1.5 * u, rect.w + 3 * u, rect.h + 3 * u, rect.r + 1.5 * u)
    c.stroke()
  },
}))

export const MOCKUP_FRAMES: FrameDef[] = [...browsers, ...phones, ...retros, ...socials]
