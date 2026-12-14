import { h } from '../../../lib/dom'
import { boxRows, edges, frameRect, gapPx, inspTitle, kv, r1, rectEl, ring, shrink, sides, tag, type Rect } from '../engine/box'
import type { StageRec } from '../engine/types'
import { dirWord, type FlexGeometry } from './geometry'

const sizeWord = (rec: StageRec, el: Element): number => {
  const r = el.getBoundingClientRect()
  return r1((rec.flex as FlexGeometry).horiz ? r.width : r.height)
}

/** Панель контейнера: направление, перенос, padding, gap, строки и размеры элементов по главной оси. */
export function containerBlock(rec: StageRec): HTMLElement {
  const { grid, info, spec } = rec
  const g = rec.flex as FlexGeometry
  const cs = info.cs as CSSStyleDeclaration
  const rg = r1(gapPx(cs.rowGap))
  const cg = r1(gapPx(cs.columnGap))
  const chips = (list: HTMLElement[]) => h('div', { class: 'pgx-chips-row' }, list)
  const lines = g.lines.map((ln) => {
    const f = Math.round(ln.freeTotal)
    return h('span', {
      class: 'pgx-chip',
      'data-tone': f < 0 ? 'warn' : null,
      title: f < 0 ? 'Элементы не помещаются, flex-shrink сжимает их' : 'Свободное место по главной оси',
      text: `${ln.boxes.length} эл. · ${f >= 0 ? `свободно ${f}px` : `не хватает ${-f}px`}`,
    })
  })
  const sizes = rec.itemEls.map((el, i) => h('span', { class: 'pgx-chip', text: `${spec.items[i].sel || spec.items[i].label || i + 1} ${sizeWord(rec, el)}px` }))
  return h('div', { class: 'pgx-insp-block' },
    inspTitle(spec.sel || '.container', `${r1(grid.offsetWidth)} × ${r1(grid.offsetHeight)}`),
    kv('direction', `${cs.flexDirection}, main ${dirWord(g.main)}`),
    kv('wrap', cs.flexWrap),
    kv('padding', sides(cs, 'padding'), '--pgx-padding'),
    kv('gap', rg === cg ? `${rg}px` : `${rg}px ${cg}px (row column)`, '--pgx-gap'),
    kv('строки', chips(lines)),
    kv(g.horiz ? 'ширины' : 'высоты', chips(sizes)),
  )
}

/** Панель элемента: margin, border, padding, content, flex-значения, размер по главной оси и строка. */
export function itemBlock(rec: StageRec, ii: number): HTMLElement {
  const el = rec.itemEls[ii]
  const it = rec.spec.items[ii]
  const g = rec.flex as FlexGeometry
  const cs = getComputedStyle(el)
  const b = frameRect(rec, el)
  const name = it.sel || it.label || `элемент ${ii + 1}`
  const lineNo = g.lines.findIndex((ln) => ln.boxes.some((o) => o.i === ii)) + 1
  return h('div', { class: 'pgx-insp-block' },
    inspTitle(name, `${r1(b.w)} × ${r1(b.h)}`),
    boxRows(el, b),
    kv('flex', `${cs.flexGrow} ${cs.flexShrink} ${cs.flexBasis}`),
    kv('align-self', cs.alignSelf),
    kv('order', cs.order),
    kv('на main', `${sizeWord(rec, el)}px, строка ${lineNo}`),
  )
}

/** Подсветка контейнера: padding и промежутки gap между элементами и между строками. */
export function drawContainerBox(rec: StageRec): void {
  const cs = rec.info.cs as CSSStyleDeclaration
  const b = frameRect(rec, rec.grid)
  const pBox = shrink(b, edges(cs, 'border', '-width'))
  const cBox = shrink(pBox, edges(cs, 'padding'))
  ring(rec.insp, pBox, cBox, 'pgx-padding')
  const g = rec.flex as FlexGeometry
  const rect = (mS: number, mL: number, cS: number, cL: number): Rect => (g.horiz ? { x: mS, y: cS, w: mL, h: cL } : { x: cS, y: mS, w: cL, h: mL })
  g.lines.forEach((ln, k) => {
    const bs = ln.sortedBoxes
    for (let j = 1; j < bs.length; j++) {
      const s0 = bs[j - 1].mb[g.mA] + bs[j - 1].mb[g.mS]
      const e0 = bs[j].mb[g.mA]
      const w = Math.min(g.mainGap, e0 - s0)
      if (w > 0.5) rectEl(rec.insp, rect(s0 + (e0 - s0 - w) / 2, w, ln.cs, ln.ce - ln.cs), 'pgx-gap')
    }
    const next = g.lines[k + 1]
    if (next) {
      const gap = next.cs - ln.ce
      const w = Math.min(g.crossGap, gap)
      if (w > 0.5) rectEl(rec.insp, rect(g.c[g.mA], g.c[g.mS], ln.ce + (gap - w) / 2, w), 'pgx-gap')
    }
  })
  tag(rec.insp, b, `${rec.spec.sel || '.container'} ${r1(b.w)} × ${r1(b.h)}`)
}

