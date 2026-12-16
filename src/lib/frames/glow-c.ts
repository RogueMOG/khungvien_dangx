import { alpha, fill } from './art-kit'
import { type Glow, authorChip, glowRing, pick } from './glow-kit'
import { type FrameDef, pad, rr } from './types'

const layout = (W: number, H: number, u: number) => pad(W, H, 62 * u, 66 * u, 62 * u, 66 * u, 24 * u)

function back(g: Glow) {
  return (f: Parameters<FrameDef['back']>[0]) => {
    const { c, W, H, u } = f
    fill(f, g.bg)
    const amb = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.7)
    amb.addColorStop(0, alpha(g.g[0], 0.1))
    amb.addColorStop(1, 'rgba(0,0,0,0)')
    c.fillStyle = amb
    c.fillRect(0, 0, W, H)
    glowRing(f, g, 10 * u, 8 * u)
  }
}

/** Chip with avatar and name inside the border, on top of the photo (top left). */
function overChip(id: string, label: string, ids: string[], mode: 'glass' | 'white' | 'neon'): FrameDef[] {
  return pick(...ids).map((g) => ({
    id: `sf-${id}-${g.id}`,
    name: `${label} ${g.name}`,
    category: 'soft',
    layout,
    back: back(g),
    front: (f) => authorChip(f, g, f.rect.x + 26 * f.u, f.rect.y + 26 * f.u, mode),
  }))
}

/** Chip at the bottom left, over a soft dark gradient so the name stays readable. */
const overBottom: FrameDef[] = pick('aurora', 'peach', 'mint', 'sky').map((g) => ({
  id: `sf-overbottom-${g.id}`,
  name: `Tác giả dưới ảnh ${g.name}`,
  category: 'soft',
  layout,
  back: back(g),
  front: (f) => {
    const { c, u, rect } = f
    c.save()
    rr(c, rect.x, rect.y, rect.w, rect.h, rect.r)
    c.clip()
    const sh = 190 * u
    const gr = c.createLinearGradient(0, rect.y + rect.h - sh, 0, rect.y + rect.h)
    gr.addColorStop(0, 'rgba(0,0,0,0)')
    gr.addColorStop(1, 'rgba(0,0,0,0.62)')
    c.fillStyle = gr
    c.fillRect(rect.x, rect.y + rect.h - sh, rect.w, sh)
    c.restore()
    authorChip(f, g, rect.x + 26 * u, rect.y + rect.h - 26 * u - 66 * u, 'glass')
  },
}))

export const GLOW_C: FrameDef[] = [
  ...overChip('over', 'Tác giả đè ảnh', ['aurora', 'peach', 'mint', 'sky', 'rose'], 'glass'),
  ...overChip('overwhite', 'Chip trắng', ['aurora', 'peach', 'mint', 'rose'], 'white'),
  ...overChip('overneon', 'Chip viền sáng', ['aurora', 'rose', 'mint'], 'neon'),
  ...overBottom,
]
