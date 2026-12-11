import { fill } from './art-kit'
import type { FrameCtx } from './types'

export function makeCanvas(w: number, h: number): HTMLCanvasElement {
  if (typeof document !== 'undefined') {
    const cv = document.createElement('canvas')
    cv.width = w
    cv.height = h
    return cv
  }
  return (globalThis as unknown as { __mkCanvas: (w: number, h: number) => HTMLCanvasElement }).__mkCanvas(w, h)
}

/** A soft, blurred cover of the user's photo. Works without ctx.filter by scaling a tiny copy up in steps. */
export function blurredCover(f: FrameCtx, tiny = 26) {
  const { c, W, H, src } = f
  if (!src) {
    fill(f, '#1a1c24')
    return
  }
  let tw = tiny
  let th = Math.max(8, Math.round((tiny * H) / W))
  let cur = makeCanvas(tw, th)
  const k = Math.max(tw / src.w, th / src.h) * 1.1
  cur.getContext('2d')?.drawImage(src.el, (tw - src.w * k) / 2, (th - src.h * k) / 2, src.w * k, src.h * k)
  while (tw < W) {
    const nw = Math.min(W, tw * 3)
    const nh = Math.round((nw * H) / W)
    const next = makeCanvas(nw, nh)
    const nc = next.getContext('2d')
    if (nc) {
      nc.imageSmoothingEnabled = true
      nc.imageSmoothingQuality = 'high'
      nc.drawImage(cur, 0, 0, tw, th, 0, 0, nw, nh)
    }
    cur = next
    tw = nw
    th = nh
  }
  c.drawImage(cur, 0, 0, W, H)
}
