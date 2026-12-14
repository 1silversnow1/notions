import { h, svg } from '../../../lib/dom'
import { edges, frameRect, gapPx, grow, px, shrink, type Rect } from '../engine/box'
import type { StageRec } from '../engine/types'

/** Вектор направления на экране: [1, 0] вправо, [0, 1] вниз. */
export type Vec = [number, number]

interface Box { i: number; order: number; r: Rect; mb: Rect }
export interface FlexLine {
  boxes: Box[]
  cs: number
  ce: number
  index: number
  sortedBoxes: Box[]
  free: { s: number; e: number; w: number; f: number }[]
  freeTotal: number
}

export interface FlexGeometry {
  cs: CSSStyleDeclaration
  main: Vec
  cross: Vec
  horiz: boolean
  mA: 'x' | 'y'
  mS: 'w' | 'h'
  cA: 'x' | 'y'
  cS: 'w' | 'h'
  c: Rect
  outer: Rect
  mainGap: number
  crossGap: number
  boxes: Box[]
  lines: FlexLine[]
  crossFree: number
}

export const dirWord = (v: Vec): string => (v[0] > 0 ? 'слева направо' : v[0] < 0 ? 'справа налево' : v[1] > 0 ? 'сверху вниз' : 'снизу вверх')
export const startSide = (v: Vec): string => (v[0] > 0 ? 'левый край' : v[0] < 0 ? 'правый край' : v[1] > 0 ? 'верхний край' : 'нижний край')
export const endSide = (v: Vec): string => startSide([-v[0], -v[1]])

/** Куда на экране смотрят главная и поперечная оси: зависит от flex-direction, flex-wrap, writing-mode и direction. */
export function dirVectors(cs: CSSStyleDeclaration): { main: Vec; cross: Vec } {
  const wm = cs.writingMode || 'horizontal-tb'
  const vertical = wm.startsWith('vertical') || wm.startsWith('sideways')
  const rtl = cs.direction === 'rtl'
  let inl: Vec
  let blk: Vec
  if (!vertical) { inl = rtl ? [-1, 0] : [1, 0]; blk = [0, 1] }
  else { inl = rtl ? [0, -1] : [0, 1]; blk = (wm === 'vertical-lr' || wm === 'sideways-lr') ? [1, 0] : [-1, 0] }
  const fd = cs.flexDirection
  let main: Vec = fd === 'row' || fd === 'row-reverse' ? inl : blk
  let cross: Vec = fd === 'row' || fd === 'row-reverse' ? blk : inl
  if (fd.endsWith('reverse')) main = [-main[0], -main[1]]
  if (cs.flexWrap === 'wrap-reverse') cross = [-cross[0], -cross[1]]
  return { main, cross }
}

/** Строки flex, свободное место и размеры по рамкам элементов на сцене. Браузер уже всё посчитал, мы читаем результат. */
export function flexGeometry(rec: StageRec): FlexGeometry {
  const cs = getComputedStyle(rec.grid)
  const { main, cross } = dirVectors(cs)
  const horiz = main[0] !== 0
  const mA = horiz ? 'x' : 'y'
  const mS = horiz ? 'w' : 'h'
  const cA = horiz ? 'y' : 'x'
  const cS = horiz ? 'h' : 'w'
  const outer = frameRect(rec, rec.grid)
  const c = shrink(shrink(outer, edges(cs, 'border', '-width')), edges(cs, 'padding'))
  const mainGap = gapPx(horiz ? cs.columnGap : cs.rowGap)
  const crossGap = gapPx(horiz ? cs.rowGap : cs.columnGap)
  const boxes: Box[] = rec.itemEls.map((el, i) => {
    const ics = getComputedStyle(el)
    const r = frameRect(rec, el)
    return { i, order: parseInt(ics.order, 10) || 0, r, mb: grow(r, edges(ics, 'margin')) }
  })
  const sorted = [...boxes].sort((a, b) => a.order - b.order || a.i - b.i)
  const forward = main[0] > 0 || main[1] > 0
  const prog = (o: Box) => (forward ? o.mb[mA] : -(o.mb[mA] + o.mb[mS]))
  const nowrap = cs.flexWrap === 'nowrap'
  const lines: FlexLine[] = []
  const newLine = (): FlexLine => ({ boxes: [], cs: 0, ce: 0, index: 0, sortedBoxes: [], free: [], freeTotal: 0 })
  if (nowrap) {
    const ln = newLine()
    ln.boxes = sorted
    lines.push(ln)
  } else {
    let cur: FlexLine | null = null
    let last = -Infinity
    for (const o of sorted) {
      const p = prog(o)
      // новая строка начинается там, где координата по главной оси пошла назад
      if (!cur || p < last - 0.5) { cur = newLine(); lines.push(cur) }
      cur.boxes.push(o)
      last = p
    }
  }
  lines.forEach((ln) => {
    ln.cs = Math.min(...ln.boxes.map((o) => o.mb[cA]))
    ln.ce = Math.max(...ln.boxes.map((o) => o.mb[cA] + o.mb[cS]))
  })
  let crossFree = 0
  if (nowrap) {
    lines[0].cs = c[cA]
    lines[0].ce = c[cA] + c[cS]
  } else {
    lines.sort((a, b) => a.cs - b.cs)
    const n = lines.length
    const total = lines.reduce((t, ln) => t + (ln.ce - ln.cs), 0) + crossGap * (n - 1)
    crossFree = c[cS] - total
    if (crossFree > 0.5 && (cs.alignContent === 'normal' || cs.alignContent === 'stretch')) {
      let pos = c[cA]
      lines.forEach((ln) => { const size = ln.ce - ln.cs + crossFree / n; ln.cs = pos; ln.ce = pos + size; pos += size + crossGap })
    }
  }
  lines.forEach((ln, k) => {
    ln.index = k
    const bs = [...ln.boxes].sort((a, b) => a.mb[mA] - b.mb[mA])
    ln.sortedBoxes = bs
    const iv: { s: number; e: number; edge: boolean }[] = []
    let pos = c[mA]
    bs.forEach((o, j) => { iv.push({ s: pos, e: o.mb[mA], edge: j === 0 }); pos = o.mb[mA] + o.mb[mS] })
    iv.push({ s: pos, e: c[mA] + c[mS], edge: true })
    ln.free = iv.map((v) => { const w = v.e - v.s; return { s: v.s, e: v.e, w, f: Math.max(0, v.edge ? w : w - mainGap) } })
    ln.freeTotal = c[mS] - bs.reduce((t, o) => t + o.mb[mS], 0) - mainGap * (bs.length - 1)
  })
  return { cs, main, cross, horiz, mA, mS, cA, cS, c, outer, mainGap, crossGap, boxes, lines, crossFree }
}

/** Две оси со стрелками и подписями краёв: main красная, cross синяя. */
function axesSvg(g: FlexGeometry): SVGSVGElement {
  const { c, main, cross } = g
  const el = svg('svg', { class: 'pgx-axes__svg' })
  const cx = c.x + c.w / 2
  const cy = c.y + c.h / 2
  const ext = 22
  // ось, идущая по экрану горизонтально, лежит на y = cy, вертикальная на x = cx
  const axis = (v: Vec, role: 'm' | 'c', name: string) => {
    const isH = v[0] !== 0
    const fwd = v[0] > 0 || v[1] > 0
    let x1: number, y1: number, x2: number, y2: number
    if (isH) { y1 = cy; y2 = cy; x1 = fwd ? c.x : c.x + c.w; x2 = fwd ? c.x + c.w + ext : c.x - ext }
    else { x1 = cx; x2 = cx; y1 = fwd ? c.y : c.y + c.h; y2 = fwd ? c.y + c.h + ext : c.y - ext }
    el.append(svg('line', { class: `pgx-ax-line ${role}`, x1, y1, x2, y2 }))
    el.append(svg('circle', { class: `pgx-ax-dot ${role}`, cx: x1, cy: y1, r: 3.5 }))
    const dx = isH ? (fwd ? 1 : -1) : 0
    const dy = isH ? 0 : (fwd ? 1 : -1)
    const px0 = -dy
    const py0 = dx
    el.append(svg('path', { class: `pgx-ax-head ${role}`, d: `M${x2},${y2} L${x2 - dx * 9 + px0 * 4.5},${y2 - dy * 9 + py0 * 4.5} L${x2 - dx * 9 - px0 * 4.5},${y2 - dy * 9 - py0 * 4.5} Z` }))
    if (isH) el.append(svg('text', { class: `pgx-ax-text ${role}`, x: x2 + dx * 6, y: cy + 4, 'text-anchor': fwd ? 'start' : 'end' }, `${name} axis`))
    else el.append(svg('text', { class: `pgx-ax-text ${role}`, x: cx + 8, y: fwd ? y2 + 12 : y2 - 6 }, `${name} axis`))
    // подписи краёв оси: у горизонтальной под контейнером, у вертикальной справа от него
    const ends: [string, number][] = [[`${name} start`, fwd ? 0 : 1], [`${name} end`, fwd ? 1 : 0]]
    ends.forEach(([label, atFar]) => {
      if (isH) el.append(svg('text', { class: `pgx-ax-text ${role}`, x: atFar ? c.x + c.w : c.x, y: c.y + c.h + 17, 'text-anchor': 'middle' }, label))
      else el.append(svg('text', { class: `pgx-ax-text ${role}`, x: c.x + c.w + 8, y: (atFar ? c.y + c.h : c.y) + 4 }, label))
    })
  }
  axis(main, 'm', 'main')
  axis(cross, 'c', 'cross')
  return el
}

/** Оверлей Flexbox: штриховка свободного места, рамки строк, оси. */
export function drawOverlay(rec: StageRec): void {
  const { spec, ghost, axes } = rec
  const g = flexGeometry(rec)
  rec.info = { cs: g.cs }
  rec.flex = g
  const show = spec.show || {}
  Object.assign(ghost.style, { left: '0', top: '0', width: '100%', height: '100%' })
  ghost.replaceChildren()
  axes.replaceChildren()
  const { c, horiz } = g
  const place = (el: HTMLElement, mStart: number, mLen: number, cStart: number, cLen: number) => {
    const r = horiz ? { x: mStart, y: cStart, w: mLen, h: cLen } : { x: cStart, y: mStart, w: cLen, h: mLen }
    Object.assign(el.style, { left: px(r.x), top: px(r.y), width: px(r.w), height: px(r.h) })
    return el
  }
  g.lines.forEach((ln) => {
    if (show.lines) ghost.append(place(h('div', { class: 'pgx-fline' }), c[g.mA], c[g.mS], ln.cs, ln.ce - ln.cs))
    if (show.free) {
      ln.free.forEach((f) => {
        if (f.f <= 0.5) return
        const start = f.s + (f.w - f.f) / 2
        const label = f.f >= (horiz ? 34 : 16) ? px(f.f) : ''
        ghost.append(place(h('div', { class: 'pgx-free', text: label }), start, f.f, ln.cs, ln.ce - ln.cs))
      })
    }
  })
  if (show.axes) axes.append(axesSvg(g))
}
