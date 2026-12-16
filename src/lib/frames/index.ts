import { BASIC_FRAMES } from './basic'
import { CREATOR_FRAMES } from './creator'
import { LAYOUT_FRAMES } from './creator-layouts'
import { ORIGINAL } from './creator-original'
import { GLOW_A } from './glow-a'
import { GLOW_B } from './glow-b'
import { GLOW_C } from './glow-c'
import { ART_A } from './art-a'
import { ART_B } from './art-b'
import { ART_C } from './art-c'
import { ART_D } from './art-d'
import { DECOR_FRAMES } from './decor'
import { MOCKUP_FRAMES } from './mockups'
import { STYLED_FRAMES } from './styled'
import type { CategoryId, FrameDef } from './types'

export type { CategoryId, FrameDef } from './types'

const RAW: FrameDef[] = [...GLOW_A, ...GLOW_B, ...GLOW_C, ...LAYOUT_FRAMES, ...CREATOR_FRAMES, ...ART_A, ...ART_B, ...ART_C, ...ART_D, ...BASIC_FRAMES, ...STYLED_FRAMES, ...MOCKUP_FRAMES, ...DECOR_FRAMES]

/** The reference frame the user supplied, pinned first. */
const SAMPLE: FrameDef[] = [ORIGINAL]
const FLAT: FrameDef[] = [...SAMPLE, ...RAW]

function familyOf(id: string): string {
  const p = id.split('-')
  if (id.startsWith('cr-')) return `cr-${p[p.length - 1]}`
  if (id.startsWith('cl-') || id.startsWith('ar-') || id.startsWith('sf-')) return `${p[0]}-${p[1]}`
  return p[0]
}

/** Interleave families so the first screen of "Tất cả" shows many different styles. */
function interleave(frames: FrameDef[]): FrameDef[] {
  const groups = new Map<string, FrameDef[]>()
  for (const f of frames) {
    const k = familyOf(f.id)
    groups.set(k, [...(groups.get(k) ?? []), f])
  }
  const lists = [...groups.values()]
  const out: FrameDef[] = []
  for (let i = 0; out.length < frames.length; i++) {
    for (const l of lists) if (l[i]) out.push(l[i])
  }
  return out
}

export const ALL_FRAMES: FrameDef[] = interleave(FLAT)

export const CATEGORIES: { id: CategoryId | 'all'; label: string; hint: string }[] = [
  { id: 'all', label: 'Tất cả', hint: 'Mọi khung' },
  { id: 'sample', label: 'Mẫu của bạn', hint: 'Khung theo ảnh mẫu bạn đã gửi' },
  { id: 'soft', label: 'Nhẹ nhàng', hint: 'Viền gradient phát sáng dịu, pastel' },
  { id: 'creator', label: 'Creator', hint: 'Neon, coin, thẻ @handle' },
  { id: 'retro', label: 'Retro & Pop', hint: 'Vaporwave, truyện tranh, tem, vé, máy quay' },
  { id: 'editorial', label: 'Biên tập', hint: 'Tạp chí, bản tin, bản vẽ, art deco, kính mờ' },
  { id: 'playful', label: 'Vui nhộn', hint: 'Sổ lưu niệm, Memphis, hoa & mây, thẻ game' },
  { id: 'shape', label: 'Hình dạng', hint: 'Elip, vòm, lục giác, đám mây' },
  { id: 'classic', label: 'Cổ điển', hint: 'Viền trơn, mat, viền đôi' },
  { id: 'color', label: 'Màu & bóng', hint: 'Gradient, thẻ nổi' },
  { id: 'photo', label: 'Polaroid & phim', hint: 'Giấy ảnh, cuộn phim' },
  { id: 'neon', label: 'Neon', hint: 'Phát sáng trên nền tối' },
  { id: 'pattern', label: 'Họa tiết', hint: 'Sọc, chấm, góc cổ điển' },
  { id: 'mockup', label: 'Mockup', hint: 'Trình duyệt, điện thoại, terminal' },
  { id: 'social', label: 'Mạng xã hội', hint: 'Thẻ X, diễn đàn' },
]

export function framesByCategory(cat: CategoryId | 'all'): FrameDef[] {
  return cat === 'all' ? ALL_FRAMES : ALL_FRAMES.filter((f) => f.category === cat)
}

/** Frames that suit a given destination, used for the quick "where will you post?" picks. */
export const DESTINATIONS = [
  { id: 'x', label: 'Bài đăng X', ratio: '16:9' as const, categories: ['soft', 'creator', 'social', 'editorial', 'retro', 'mockup'] as CategoryId[] },
  { id: 'web', label: 'Bài viết web', ratio: '16:9' as const, categories: ['soft', 'editorial', 'creator', 'mockup', 'shape', 'color'] as CategoryId[] },
  { id: 'forum', label: 'Diễn đàn', ratio: '4:3' as const, categories: ['soft', 'social', 'retro', 'playful', 'photo', 'creator'] as CategoryId[] },
  { id: 'square', label: 'Vuông 1:1', ratio: '1:1' as const, categories: ['soft', 'playful', 'shape', 'photo', 'pattern', 'creator'] as CategoryId[] },
]
