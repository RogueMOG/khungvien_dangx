import { alpha, fill, handleOf, label, measure } from './art-kit'
import { footer, glowRing, gradAcross, pick, sparkle4, watermark } from './glow-kit'
import { type FrameDef, pad, rr } from './types'

/* 7. Ánh sáng loang sau thẻ */
const bloom: FrameDef[] = pick('aurora', 'peach', 'mint', 'sky').map((g) => ({
  id: `sf-bloom-${g.id}`,
  name: `Ánh sáng loang ${g.name}`,
  category: 'soft',
  layout: (W, H, u) => pad(W, H, 100 * u, 130 * u, 150 * u, 130 * u, 28 * u),
  back: (f) => {
    const { c, W, H, u, rect } = f
    fill(f, g.bg)
    const spots: [number, number, string][] = [[0.08, 0.2, g.g[0]], [0.92, 0.25, g.g[2]], [0.5, 1.02, g.g[1]]]
    for (const [x, y, col] of spots) {
      const gr = c.createRadialGradient(W * x, H * y, 0, W * x, H * y, 620 * u)
      gr.addColorStop(0, alpha(col, 0.5))
      gr.addColorStop(1, alpha(col, 0))
      c.fillStyle = gr
      c.fillRect(0, 0, W, H)
    }
    c.strokeStyle = 'rgba(255,255,255,0.65)'
    c.lineWidth = 3 * u
    rr(c, rect.x - 8 * u, rect.y - 8 * u, rect.w + 16 * u, rect.h + 16 * u, rect.r + 8 * u)
    c.stroke()
  },
  front: (f) => {
    const { c, W, u, rect } = f
    const h = handleOf(f)
    const w = measure(f, h, 26 * u, 500) + 90 * u
    const y = rect.y + rect.h + 40 * u
    c.save()
    rr(c, W / 2 - w / 2, y, w, 54 * u, 27 * u)
    c.fillStyle = 'rgba(255,255,255,0.12)'
    c.fill()
    c.strokeStyle = 'rgba(255,255,255,0.45)'
    c.lineWidth = 2.5 * u
    c.stroke()
    c.restore()
    label(f, h, W / 2, y + 28 * u, 26 * u, 'rgba(255,255,255,0.92)', { align: 'center', weight: 500, max: w - 40 * u })
  },
}))

/* 8. Bóng màu (nền sáng) */
const tint: FrameDef[] = pick('aurora', 'peach', 'mint', 'sky', 'rose').map((g) => ({
  id: `sf-tint-${g.id}`,
  name: `Bóng màu ${g.name}`,
  category: 'soft',
  layout: (W, H, u) => pad(W, H, 80 * u, 110 * u, 140 * u, 110 * u, 24 * u),
  back: (f) => {
    const { c, u, rect } = f
    fill(f, g.light)
    const plate = (dx: number, dy: number, color: string) => {
      c.save()
      c.shadowColor = alpha(color, 0.75)
      c.shadowBlur = 64 * u
      c.shadowOffsetX = dx * u
      c.shadowOffsetY = dy * u
      c.fillStyle = '#ffffff'
      rr(c, rect.x, rect.y, rect.w, rect.h, rect.r)
      c.fill()
      c.restore()
    }
    plate(-14, 24, g.g[0])
    plate(16, 28, g.g[2])
    c.fillStyle = '#ffffff'
    rr(c, rect.x - 10 * u, rect.y - 10 * u, rect.w + 20 * u, rect.h + 20 * u, rect.r + 10 * u)
    c.fill()
  },
  front: (f) => footer(f, g, false, g.ink),
}))

/* 9. Vòng chấm sáng */
const dots: FrameDef[] = pick('aurora', 'sky', 'rose', 'peach').map((g) => ({
  id: `sf-dots-${g.id}`,
  name: `Vòng chấm sáng ${g.name}`,
  category: 'soft',
  layout: (W, H, u) => pad(W, H, 84 * u, 92 * u, 132 * u, 92 * u, 22 * u),
  back: (f) => {
    const { c, u, rect } = f
    fill(f, g.bg)
    watermark(f, '#ffffff', 0.03)
    c.save()
    c.strokeStyle = gradAcross(f, g, rect.x, rect.y, rect.x + rect.w, rect.y + rect.h)
    c.lineWidth = 9 * u
    c.lineCap = 'round'
    c.setLineDash([0.1, 22 * u])
    c.shadowColor = g.g[1]
    c.shadowBlur = 20 * u
    rr(c, rect.x - 26 * u, rect.y - 26 * u, rect.w + 52 * u, rect.h + 52 * u, rect.r + 26 * u)
    c.stroke()
    c.restore()
    c.strokeStyle = 'rgba(255,255,255,0.55)'
    c.lineWidth = 2.5 * u
    rr(c, rect.x - 5 * u, rect.y - 5 * u, rect.w + 10 * u, rect.h + 10 * u, rect.r + 5 * u)
    c.stroke()
  },
  front: (f) => {
    const { c, u, rect } = f
    sparkle4(c, rect.x + rect.w + 30 * u, rect.y - 30 * u, 16 * u, g.g[2])
    sparkle4(c, rect.x - 30 * u, rect.y + rect.h + 30 * u, 11 * u, g.g[0])
    footer(f, g, true, 'rgba(255,255,255,0.78)')
  },
}))

/* 10. Bo tròn lớn */
const pill: FrameDef[] = pick('aurora', 'mint', 'rose', 'sky').map((g) => ({
  id: `sf-round-${g.id}`,
  name: `Bo tròn lớn ${g.name}`,
  category: 'soft',
  layout: (W, H, u) => pad(W, H, 70 * u, 110 * u, 130 * u, 110 * u, 76 * u),
  back: (f) => {
    const { c, W, H, u } = f
    fill(f, g.bg)
    const amb = c.createRadialGradient(W / 2, H * 0.4, 0, W / 2, H * 0.4, Math.max(W, H) * 0.6)
    amb.addColorStop(0, alpha(g.g[1], 0.14))
    amb.addColorStop(1, 'rgba(0,0,0,0)')
    c.fillStyle = amb
    c.fillRect(0, 0, W, H)
    glowRing(f, g, 10 * u, 8 * u, { blur: 40 })
  },
  front: (f) => footer(f, g, true, 'rgba(255,255,255,0.78)'),
}))

/* 11. Thanh gradient mảnh (sáng + tối) */
const bars: FrameDef[] = pick('aurora', 'peach', 'mint').flatMap((g) =>
  (['dark', 'light'] as const).map(
    (mode): FrameDef => ({
      id: `sf-bar-${g.id}-${mode}`,
      name: `Thanh mảnh ${g.name} ${mode === 'dark' ? 'tối' : 'sáng'}`,
      category: 'soft',
      layout: (W, H, u) => pad(W, H, 96 * u, 100 * u, 140 * u, 100 * u, 18 * u),
      back: (f) => {
        const { c, u, rect } = f
        fill(f, mode === 'dark' ? g.bg : g.light)
        c.save()
        c.shadowColor = alpha(g.g[1], mode === 'dark' ? 0.7 : 0.4)
        c.shadowBlur = 24 * u
        c.fillStyle = gradAcross(f, g, rect.x, 0, rect.x + rect.w, 0)
        rr(c, rect.x, rect.y - 34 * u, rect.w, 10 * u, 5 * u)
        c.fill()
        c.restore()
        if (mode === 'light') {
          c.save()
          c.shadowColor = 'rgba(60,50,90,0.18)'
          c.shadowBlur = 44 * u
          c.shadowOffsetY = 16 * u
          c.fillStyle = '#fff'
          rr(c, rect.x, rect.y, rect.w, rect.h, rect.r)
          c.fill()
          c.restore()
        }
      },
      front: (f) => {
        const { c, u, rect } = f
        const ink = mode === 'dark' ? 'rgba(255,255,255,0.8)' : g.ink
        c.save()
        c.strokeStyle = gradAcross(f, g, rect.x, 0, rect.x + rect.w, 0)
        c.lineWidth = 3 * u
        c.beginPath()
        c.moveTo(rect.x, rect.y + rect.h + 40 * u)
        c.lineTo(rect.x + rect.w, rect.y + rect.h + 40 * u)
        c.stroke()
        c.restore()
        label(f, f.caption || handleOf(f), rect.x, rect.y + rect.h + 82 * u, 28 * u, ink, { weight: 500, max: rect.w * 0.55 })
        label(f, `X : ${handleOf(f)}`, rect.x + rect.w, rect.y + rect.h + 82 * u, 24 * u, ink, { align: 'right', weight: 500, max: rect.w * 0.4 })
      },
    }),
  ),
)

/* 12. Tấm kính mờ */
const plate: FrameDef[] = pick('aurora', 'peach', 'mint', 'rose').map((g) => ({
  id: `sf-plate-${g.id}`,
  name: `Tấm kính ${g.name}`,
  category: 'soft',
  layout: (W, H, u) => pad(W, H, 112 * u, 130 * u, 150 * u, 130 * u, 22 * u),
  back: (f) => {
    const { c, W, H, u, rect } = f
    fill(f, g.bg)
    const gl = c.createRadialGradient(W / 2, H + 100 * u, 0, W / 2, H + 100 * u, W * 0.6)
    gl.addColorStop(0, alpha(g.g[1], 0.35))
    gl.addColorStop(1, alpha(g.g[1], 0))
    c.fillStyle = gl
    c.fillRect(0, 0, W, H)
    const o = 30 * u
    c.fillStyle = 'rgba(255,255,255,0.07)'
    rr(c, rect.x - o, rect.y - o, rect.w + o * 2, rect.h + o * 2, rect.r + o)
    c.fill()
    c.save()
    c.strokeStyle = gradAcross(f, g, rect.x, rect.y, rect.x + rect.w, rect.y + rect.h)
    c.lineWidth = 3.5 * u
    c.shadowColor = g.g[1]
    c.shadowBlur = 18 * u
    rr(c, rect.x - o, rect.y - o, rect.w + o * 2, rect.h + o * 2, rect.r + o)
    c.stroke()
    c.restore()
  },
  front: (f) => footer(f, g, true, 'rgba(255,255,255,0.78)'),
}))

/* 13. Bong bóng màu (sáng) */
const bubbles: FrameDef[] = pick('aurora', 'peach', 'mint', 'sky').map((g) => ({
  id: `sf-bubble-${g.id}`,
  name: `Bong bóng ${g.name}`,
  category: 'soft',
  layout: (W, H, u) => pad(W, H, 110 * u, 150 * u, 150 * u, 150 * u, 24 * u),
  back: (f) => {
    const { c, W, H, u, rect } = f
    fill(f, g.light)
    const circ = [[0.1, 0.18, 230, 0], [0.18, 0.05, 130, 2], [0.92, 0.85, 280, 1], [0.84, 0.97, 150, 0], [0.95, 0.12, 120, 2]] as const
    for (const [x, y, r, k] of circ) {
      c.fillStyle = alpha(g.g[k], 0.38)
      c.beginPath()
      c.arc(W * x, H * y, r * u, 0, Math.PI * 2)
      c.fill()
    }
    c.save()
    c.shadowColor = 'rgba(70,60,100,0.2)'
    c.shadowBlur = 40 * u
    c.shadowOffsetY = 14 * u
    c.fillStyle = '#ffffff'
    rr(c, rect.x - 12 * u, rect.y - 12 * u, rect.w + 24 * u, rect.h + 24 * u, rect.r + 12 * u)
    c.fill()
    c.restore()
  },
  front: (f) => footer(f, g, false, g.ink),
}))

/* 14. Đường mảnh tối giản */
const hair: FrameDef[] = pick('aurora', 'peach', 'mint', 'sky', 'rose').map((g) => ({
  id: `sf-hair-${g.id}`,
  name: `Đường mảnh ${g.name}`,
  category: 'soft',
  layout: (W, H, u) => pad(W, H, 76 * u, 96 * u, 126 * u, 96 * u, 10 * u),
  back: (f) => {
    const { c, u, rect } = f
    fill(f, g.bg)
    c.fillStyle = 'rgba(255,255,255,0.05)'
    for (let y = 20 * u; y < f.H; y += 36 * u) for (let x = 20 * u; x < f.W; x += 36 * u) c.fillRect(x, y, 2.5 * u, 2.5 * u)
    c.strokeStyle = gradAcross(f, g, rect.x, rect.y, rect.x + rect.w, rect.y + rect.h)
    c.lineWidth = 2.5 * u
    rr(c, rect.x - 14 * u, rect.y - 14 * u, rect.w + 28 * u, rect.h + 28 * u, rect.r + 14 * u)
    c.stroke()
  },
  front: (f) => {
    const { u, rect } = f
    label(f, handleOf(f), rect.x - 14 * u, rect.y + rect.h + 66 * u, 24 * u, 'rgba(255,255,255,0.75)', { weight: 500, max: rect.w * 0.5 })
    label(f, f.caption || '', rect.x + rect.w + 14 * u, rect.y + rect.h + 66 * u, 24 * u, 'rgba(255,255,255,0.55)', { align: 'right', weight: 500, max: rect.w * 0.45 })
  },
}))

export const GLOW_B: FrameDef[] = [...bloom, ...tint, ...dots, ...pill, ...bars, ...plate, ...bubbles, ...hair]
