import { type FrameDef, fillAll, linearBg, pad, rr, strokeRR } from './types'

const SOLIDS: [string, string][] = [
  ['Tuyết', '#ffffff'],
  ['Mực', '#111418'],
  ['Kem', '#f6efe0'],
  ['Hải quân', '#122d45'],
  ['Đỏ thẫm', '#c8283f'],
  ['Vàng', '#d4a437'],
  ['Xô thơm', '#9db39a'],
  ['Hồng phấn', '#f4c6cf'],
  ['Trời', '#a9d2f2'],
  ['Đá phiến', '#3b4452'],
  ['Bạc hà', '#bfe9d6'],
  ['Oải hương', '#cdbff0'],
]

const keep = <T,>(a: T[], idx: number[]) => idx.map((i) => a[i])

const solid: FrameDef[] = keep(SOLIDS, [1, 2, 3, 4, 5, 6]).map(([name, color], i) => ({
  id: `solid-${i}`,
  name: `Viền ${name}`,
  category: 'classic',
  layout: (W, H, u) => pad(W, H, 44 * u, 44 * u, 44 * u, 44 * u, 4 * u),
  back: (f) => fillAll(f, color),
}))

const MATS: [string, string, string][] = [
  ['Trắng gallery', '#ffffff', '#c9ced6'],
  ['Kem cổ điển', '#f6efe0', '#c9a96a'],
  ['Đen mờ', '#101216', '#8a8f99'],
  ['Xám khói', '#e8e9ec', '#7b8190'],
  ['Hải quân', '#14233a', '#c9a96a'],
  ['Xanh rêu', '#e4ebe1', '#6d8a6a'],
  ['Hồng phấn', '#fbeaee', '#c8607a'],
  ['Giấy kraft', '#d9c3a3', '#fff7e8'],
  ['Than chì', '#262a31', '#e8c872'],
  ['Xanh băng', '#e6f1fa', '#4b86b8'],
]

const mats: FrameDef[] = keep(MATS, [0, 1, 2, 4, 8, 9]).map(([name, bg, line], i) => ({
  id: `mat-${i}`,
  name: `Mat ${name}`,
  category: 'classic',
  layout: (W, H, u) => pad(W, H, 90 * u, 90 * u, 90 * u, 90 * u),
  back: (f) => {
    fillAll(f, bg)
    strokeRR(f, 26 * f.u, line, 3 * f.u, 0)
  },
}))

const DOUBLES: [string, string, string][] = [
  ['Vàng trên đen', '#0f1115', '#d4a437'],
  ['Trắng trên navy', '#122d45', '#ffffff'],
  ['Bạc trên than', '#23272e', '#cfd5de'],
  ['Hồng trên kem', '#fbf3ea', '#c8607a'],
  ['Xanh trên trắng', '#ffffff', '#1061a6'],
  ['Đỏ trên kem', '#f6efe0', '#b3243a'],
  ['Lục trên kem', '#f1f0e4', '#2f6b4f'],
  ['Tím trên đen', '#14111f', '#a88be8'],
]

const doubles: FrameDef[] = keep(DOUBLES, [0, 1, 3, 5]).map(([name, bg, line], i) => ({
  id: `double-${i}`,
  name: `Đôi ${name}`,
  category: 'classic',
  layout: (W, H, u) => pad(W, H, 80 * u, 80 * u, 80 * u, 80 * u),
  back: (f) => {
    fillAll(f, bg)
    strokeRR(f, 14 * f.u, line, 6 * f.u, 0)
    strokeRR(f, 34 * f.u, line, 2 * f.u, 0)
  },
}))

const ROUNDS: [string, string, number, number][] = [
  ['Bo nhẹ trắng', '#ffffff', 28, 40],
  ['Bo nhẹ đen', '#111418', 28, 40],
  ['Bo lớn kem', '#f6efe0', 70, 44],
  ['Bo lớn navy', '#122d45', 70, 44],
  ['Squircle hồng', '#f7c9d4', 110, 50],
  ['Squircle xanh', '#bfe0f7', 110, 50],
  ['Bo cực đại mint', '#c8efde', 160, 56],
  ['Bo cực đại tím', '#d8cdf6', 160, 56],
]

const rounds: FrameDef[] = ROUNDS.map(([name, bg, radius, p], i) => ({
  id: `round-${i}`,
  name,
  category: 'classic',
  layout: (W, H, u) => pad(W, H, p * u, p * u, p * u, p * u, radius * u),
  back: (f) => fillAll(f, bg),
}))

const GRADIENTS: [string, string, string][] = [
  ['Hoàng hôn', '#ff9a6b', '#c850c0'],
  ['Đại dương', '#2193b0', '#6dd5ed'],
  ['Bình minh', '#fddb92', '#d1fdff'],
  ['Rừng', '#134e5e', '#71b280'],
  ['Kẹo ngọt', '#f8b6d4', '#b9c8ff'],
  ['Than lửa', '#232526', '#6b7280'],
  ['Oải hương', '#a18cd1', '#fbc2eb'],
  ['Đào', '#ffecd2', '#fcb69f'],
  ['Cực quang', '#0f9b8e', '#6a4fe0'],
  ['Hải quân', '#0d1b2f', '#1061a6'],
]

const gradients: FrameDef[] = GRADIENTS.map(([name, a, b], i) => ({
  id: `grad-${i}`,
  name: `Gradient ${name}`,
  category: 'color',
  layout: (W, H, u) => pad(W, H, 40 * u, 40 * u, 40 * u, 40 * u, 26 * u),
  back: (f) => fillAll(f, linearBg(f, a, b, 135)),
}))

const SHADOWS: [string, string, string][] = [
  ['Nền xám nhạt', '#eceef2', '#f7f8fa'],
  ['Nền kem', '#efe6d6', '#faf5ea'],
  ['Nền hồng', '#f6dbe3', '#fdf0f4'],
  ['Nền xanh', '#d6e6f5', '#eef5fc'],
  ['Nền xô thơm', '#d9e4d5', '#eff4ed'],
  ['Nền đêm', '#171b24', '#262c3a'],
]

const shadows: FrameDef[] = SHADOWS.map(([name, a, b], i) => ({
  id: `shadow-${i}`,
  name: `Thẻ nổi ${name}`,
  category: 'color',
  layout: (W, H, u) => pad(W, H, 96 * u, 96 * u, 96 * u, 96 * u, 22 * u),
  back: (f) => {
    const { c, rect, u } = f
    fillAll(f, linearBg(f, a, b, 120))
    c.save()
    c.shadowColor = i === 5 ? 'rgba(0,0,0,0.6)' : 'rgba(18,45,69,0.28)'
    c.shadowBlur = 60 * u
    c.shadowOffsetY = 22 * u
    c.fillStyle = '#ffffff'
    rr(c, rect.x, rect.y, rect.w, rect.h, rect.r)
    c.fill()
    c.restore()
  },
}))

export const BASIC_FRAMES: FrameDef[] = [...solid, ...mats, ...doubles, ...rounds, ...gradients, ...shadows]
