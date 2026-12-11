import { alpha, fill, handleOf, label, measure } from './art-kit'
import { type Glow, footer, glowRing, gradAcross, pick, pixelAvatar, sparkle4, watermark } from './glow-kit'
import { blurredCover } from './soft-kit'
import { type FrameDef, pad, rr } from './types'

const std = (W: number, H: number, u: number) => pad(W, H, 62 * u, 66 * u, 118 * u, 66 * u, 24 * u)

/* 1. Viền ánh sáng (tối) — đúng tinh thần ảnh mẫu */
const glow: FrameDef[] = pick('aurora', 'peach', 'mint', 'sky', 'rose').map((g) => ({
  id: `sf-glow-${g.id}`,
  name: `Viền ánh sáng ${g.name}`,
  category: 'soft',
  layout: std,
  back: (f) => {
    const { c, W, H, u } = f
    fill(f, g.bg)
    const amb = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.7)
    amb.addColorStop(0, alpha(g.g[0], 0.1))
    amb.addColorStop(1, 'rgba(0,0,0,0)')
    c.fillStyle = amb
    c.fillRect(0, 0, W, H)
    watermark(f, '#ffffff', 0.035)
    glowRing(f, g, 10 * u, 8 * u)
  },
  front: (f) => footer(f, g, true, 'rgba(255,255,255,0.78)'),
}))

/* 2. Viền ánh sáng (sáng) */
const glowLight: FrameDef[] = pick('aurora', 'peach', 'mint', 'rose').map((g) => ({
  id: `sf-glowlight-${g.id}`,
  name: `Ánh sáng nền trắng ${g.name}`,
  category: 'soft',
  layout: std,
  back: (f) => {
    const { u } = f
    fill(f, g.light)
    watermark(f, g.ink, 0.045)
    glowRing(f, g, 10 * u, 8 * u, { blur: 26, bloom: 0.55 })
  },
  front: (f) => footer(f, g, false, g.ink),
}))

/* 3. Ánh sáng lấy từ chính ảnh */
const ambient = [
  { id: 'soft', name: 'Nhạt', veil: 0.28 },
  { id: 'mid', name: 'Vừa', veil: 0.45 },
  { id: 'deep', name: 'Tối', veil: 0.62 },
]

const fromPhoto: FrameDef[] = ambient.map((a) => ({
  id: `sf-ambient-${a.id}`,
  name: `Ánh sáng từ ảnh ${a.name}`,
  category: 'soft',
  layout: (W, H, u) => pad(W, H, 84 * u, 96 * u, 138 * u, 96 * u, 28 * u),
  back: (f) => {
    const { c, W, H, u, rect } = f
    blurredCover(f)
    c.fillStyle = `rgba(8,10,16,${a.veil})`
    c.fillRect(0, 0, W, H)
    c.save()
    c.shadowColor = 'rgba(0,0,0,0.55)'
    c.shadowBlur = 70 * u
    c.shadowOffsetY = 26 * u
    c.fillStyle = '#000'
    rr(c, rect.x, rect.y, rect.w, rect.h, rect.r)
    c.fill()
    c.restore()
    c.strokeStyle = 'rgba(255,255,255,0.7)'
    c.lineWidth = 3 * u
    rr(c, rect.x - 6 * u, rect.y - 6 * u, rect.w + 12 * u, rect.h + 12 * u, rect.r + 6 * u)
    c.stroke()
  },
  front: (f) => footer(f, { id: 'x', name: 'x', g: ['#ffffff', '#e8eeff', '#ffffff'], bg: '', light: '', ink: '' }, true, 'rgba(255,255,255,0.85)'),
}))

/* 4. Viền kép với chấm góc */
const double: FrameDef[] = pick('aurora', 'sky', 'rose', 'mint').map((g) => ({
  id: `sf-double-${g.id}`,
  name: `Viền kép ${g.name}`,
  category: 'soft',
  layout: (W, H, u) => pad(W, H, 84 * u, 90 * u, 130 * u, 90 * u, 18 * u),
  back: (f) => {
    const { c, W, H, u, rect } = f
    fill(f, g.bg)
    watermark(f, '#ffffff', 0.03)
    glowRing(f, g, 10 * u, 6 * u, { blur: 28 })
    glowRing(f, g, 32 * u, 2.5 * u, { blur: 14, bloom: 0.6, white: false, radius: 18 * u })
    c.fillStyle = g.g[1]
    for (const [x, y] of [[rect.x - 32 * u, rect.y - 32 * u], [rect.x + rect.w + 32 * u, rect.y - 32 * u], [rect.x - 32 * u, rect.y + rect.h + 32 * u], [rect.x + rect.w + 32 * u, rect.y + rect.h + 32 * u]]) {
      c.save()
      c.shadowColor = g.g[1]
      c.shadowBlur = 14 * u
      c.beginPath()
      c.arc(x, y, 6 * u, 0, Math.PI * 2)
      c.fill()
      c.restore()
    }
    void W
    void H
  },
  front: (f) => footer(f, g, true, 'rgba(255,255,255,0.78)'),
}))

/* 5. Chip tác giả phía trên */
const author: FrameDef[] = pick('aurora', 'peach', 'mint', 'sky').map((g) => ({
  id: `sf-author-${g.id}`,
  name: `Chip tác giả ${g.name}`,
  category: 'soft',
  layout: (W, H, u) => pad(W, H, 190 * u, 66 * u, 118 * u, 66 * u, 24 * u),
  back: (f) => {
    const { u } = f
    fill(f, g.bg)
    watermark(f, '#ffffff', 0.03)
    glowRing(f, g, 10 * u, 7 * u)
  },
  front: (f) => {
    const { c, u, rect } = f
    const h = handleOf(f)
    pixelAvatar(f, rect.x + 44 * u, 92 * u, 76 * u, g)
    label(f, h, rect.x + 104 * u, 76 * u, 38 * u, '#ffffff', { max: rect.w * 0.5 })
    const tx = rect.x + 104 * u + Math.min(measure(f, h, 38 * u), rect.w * 0.5) + 26 * u
    c.fillStyle = g.g[1]
    c.beginPath()
    c.arc(tx, 76 * u, 14 * u, 0, Math.PI * 2)
    c.fill()
    c.strokeStyle = '#0a0d14'
    c.lineWidth = 4 * u
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.beginPath()
    c.moveTo(tx - 6 * u, 76 * u)
    c.lineTo(tx - 1 * u, 82 * u)
    c.lineTo(tx + 7 * u, 70 * u)
    c.stroke()
    label(f, f.caption || 'vừa xong', rect.x + 104 * u, 116 * u, 26 * u, 'rgba(255,255,255,0.6)', { weight: 500, max: rect.w * 0.6 })
    label(f, `X : ${h}`, rect.x + rect.w, rect.y + rect.h + 62 * u, 24 * u, 'rgba(255,255,255,0.7)', { align: 'right', weight: 500, max: rect.w * 0.5 })
  },
}))

/* 6. Thẻ xếp lớp */
const stack: FrameDef[] = pick('aurora', 'peach', 'mint', 'rose').map((g) => ({
  id: `sf-stack-${g.id}`,
  name: `Thẻ xếp lớp ${g.name}`,
  category: 'soft',
  layout: (W, H, u) => pad(W, H, 96 * u, 120 * u, 140 * u, 120 * u, 26 * u),
  back: (f) => {
    const { c, u, rect } = f
    fill(f, g.bg)
    watermark(f, '#ffffff', 0.03)
    const cx = rect.x + rect.w / 2
    const cy = rect.y + rect.h / 2
    const sheet = (ang: number, a: number, c0: string, c1: string, grow: number) => {
      c.save()
      c.translate(cx, cy)
      c.rotate(ang)
      c.translate(-cx, -cy)
      const gr = c.createLinearGradient(rect.x, rect.y, rect.x + rect.w, rect.y + rect.h)
      gr.addColorStop(0, alpha(c0, a))
      gr.addColorStop(1, alpha(c1, a))
      c.fillStyle = gr
      c.shadowColor = alpha(c0, 0.5)
      c.shadowBlur = 36 * u
      rr(c, rect.x - grow, rect.y - grow, rect.w + grow * 2, rect.h + grow * 2, rect.r + grow)
      c.fill()
      c.restore()
    }
    sheet(-0.05, 0.5, g.g[0], g.g[1], 8 * u)
    sheet(0.035, 0.5, g.g[1], g.g[2], 8 * u)
    glowRing(f, g, 8 * u, 5 * u, { blur: 22, bloom: 0.7 })
  },
  front: (f) => footer(f, g, true, 'rgba(255,255,255,0.78)'),
}))

void sparkle4
void gradAcross
export type { Glow }
export const GLOW_A: FrameDef[] = [...glow, ...glowLight, ...fromPhoto, ...double, ...author, ...stack]
