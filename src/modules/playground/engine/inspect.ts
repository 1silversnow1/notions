import { h } from '../../../lib/dom'
import { edges, frameRect, grow, r1, rectEl, ring, shrink, tag } from './box'
import type { Demo, StageRec } from './types'

/** Подсветка элемента как в DevTools: margin, border, padding, content и подпись с размерами. */
function drawItemBox(rec: StageRec, ii: number): void {
  const el = rec.itemEls[ii]
  const it = rec.spec.items[ii]
  const cs = getComputedStyle(el)
  const b = frameRect(rec, el)
  const mBox = grow(b, edges(cs, 'margin'))
  const pBox = shrink(b, edges(cs, 'border', '-width'))
  const cBox = shrink(pBox, edges(cs, 'padding'))
  ring(rec.insp, mBox, b, 'pgx-margin')
  ring(rec.insp, b, pBox, 'pgx-border')
  ring(rec.insp, pBox, cBox, 'pgx-padding')
  rectEl(rec.insp, cBox, 'pgx-content')
  tag(rec.insp, mBox, `${it.sel || it.label || ''} ${r1(b.w)} × ${r1(b.h)}`.trim())
}

/** Инспектор: панель с размерами под сценой и подсветка на сцене. Наведённый элемент главнее закреплённого. */
export function drawInspect(d: Demo): void {
  const act = d.hover || d.pin
  const { domain } = d
  d.recs.forEach((rec, si) => {
    rec.insp.replaceChildren()
    if (!rec.info) { rec.readout.replaceChildren(); return }
    const here = act && act.si === si
    const panel = h('div', { class: 'pgx-insp-panel' }, domain.containerBlock(rec))
    let draw: (() => void) | null = null
    if (here && act.ii >= 0 && rec.itemEls[act.ii]) {
      panel.append(domain.itemBlock(rec, act.ii))
      draw = () => drawItemBox(rec, act.ii)
    } else if (here && act.ii === -1) {
      draw = () => domain.drawContainerBox(rec)
    } else if (si === d.recs.length - 1) {
      panel.append(h('p', { class: 'pgx-insp-hint', text: domain.hints.inspect }))
    }
    // сначала панель под сценой: она может изменить высоту страницы, появится полоса прокрутки и сетка станет уже,
    // поэтому подсветка рисуется только после неё
    rec.readout.replaceChildren(panel)
    if (draw) draw()
  })
}

/** Подпись положения сцен: если она изменилась после отрисовки, подсветка и линии устарели. */
export function layoutSig(d: Demo): string {
  return d.recs.map((r) => {
    const g = r.grid.getBoundingClientRect()
    return `${Math.round(r.frame.getBoundingClientRect().width)}|${Math.round(g.height)}|${Math.round(g.left - r.body.getBoundingClientRect().left)}|${d.domain.layoutSig(r)}`
  }).join('/')
}

export const isShown = (d: Demo): boolean => Boolean(d.stagesEl) && d.stagesEl.offsetParent !== null

export function inspectNow(d: Demo): void {
  const sig = layoutSig(d)
  drawInspect(d)
  requestAnimationFrame(() => { if (isShown(d) && layoutSig(d) !== sig) d.redraw() })
}
