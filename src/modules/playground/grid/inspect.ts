import { h } from '../../../lib/dom'
import { boxRows, edges, frameRect, gapPx, inspTitle, kv, r1, rectEl, ring, shrink, sides, tag } from '../engine/box'
import type { StageRec } from '../engine/types'
import type { GridGeo, GridInfo, Span } from './geometry'

const spanText = (one: string, many: string, from: number | null, to: number | null): string | null => {
  if (from == null || to == null) return null
  return from === to ? `${one} ${from + 1}` : `${many} ${from + 1}–${to + 1}`
}

/** Какие треки покрывает отрезок [start, start + size]. */
function coveredTracks(cells: Span[], start: number, size: number): [number | null, number | null] {
  let from: number | null = null
  let to: number | null = null
  cells.forEach(([p, s], i) => {
    if (p < start + size - 0.5 && p + s > start + 0.5) { if (from == null) from = i; to = i }
  })
  return [from, to]
}

/** Строка чипов с размерами треков: неявные и схлопнутые помечены. */
function trackRow(sizes: number[], explicitCount: number, collapsedFrom: number | null): HTMLElement {
  return h('div', { class: 'pgx-chips-row' },
    sizes.length
      ? sizes.map((s, i) => {
        const implicit = i >= explicitCount
        const collapsed = collapsedFrom != null && i >= collapsedFrom && i < explicitCount
        return h('span', {
          class: 'pgx-chip',
          'data-tone': implicit ? 'warn' : collapsed ? 'muted' : null,
          title: implicit ? 'Неявный трек' : collapsed ? 'Пустой трек схлопнулся' : 'Трек явной сетки',
          text: `${r1(s)}px${implicit ? ' · неявная' : ''}${collapsed ? ' · схлопнулась' : ''}`,
        })
      })
      : h('span', { text: 'нет' }))
}

/** Панель контейнера: размеры, padding, gap, колонки и строки с пометками неявных треков. */
export function containerBlock(rec: StageRec): HTMLElement {
  const { grid, spec } = rec
  const info = rec.info as GridInfo
  const cs = info.cs
  const rg = r1(gapPx(cs.rowGap))
  const cg = r1(gapPx(cs.columnGap))
  return h('div', { class: 'pgx-insp-block' },
    inspTitle(spec.sel || '.container', `${r1(grid.offsetWidth)} × ${r1(grid.offsetHeight)}`),
    kv('padding', sides(cs, 'padding'), '--pgx-padding'),
    kv('gap', rg === cg ? `${rg}px` : `${rg}px ${cg}px (row column)`, '--pgx-gap'),
    kv('колонки', trackRow(info.cols.sizes, info.exCols, info.collapsed ? info.exCols - info.collapsed : null)),
    kv('строки', trackRow(info.rows.sizes, info.exRows, null)),
  )
}

/** Панель элемента: margin, border, padding, content и какие колонки и строки он занимает. */
export function itemBlock(rec: StageRec, ii: number): HTMLElement {
  const el = rec.itemEls[ii]
  const it = rec.spec.items[ii]
  const b = frameRect(rec, el)
  let place = '—'
  const geo = rec.geo as GridGeo | null
  if (geo) {
    const { gl, gt, colCells, rowCells } = geo
    const [c0, c1] = coveredTracks(colCells, b.x - gl, b.w)
    const [r0, r1_] = coveredTracks(rowCells, b.y - gt, b.h)
    place = [spanText('колонка', 'колонки', c0, c1), spanText('строка', 'строки', r0, r1_)].filter(Boolean).join(', ') || '—'
  }
  const name = it.sel || it.label || `элемент ${ii + 1}`
  return h('div', { class: 'pgx-insp-block' },
    inspTitle(name, `${r1(b.w)} × ${r1(b.h)}`),
    boxRows(el, b),
    kv('занимает', place),
  )
}

/** Подсветка контейнера: padding и промежутки gap между колонками и строками. */
export function drawContainerBox(rec: StageRec): void {
  const cs = (rec.info as GridInfo).cs
  const b = frameRect(rec, rec.grid)
  const pBox = shrink(b, edges(cs, 'border', '-width'))
  const cBox = shrink(pBox, edges(cs, 'padding'))
  ring(rec.insp, pBox, cBox, 'pgx-padding')
  const geo = rec.geo as GridGeo | null
  if (geo) {
    const { gl, gt, colCells, rowCells } = geo
    const top = gt + rowCells[0][0]
    const bottom = gt + rowCells[rowCells.length - 1][0] + rowCells[rowCells.length - 1][1]
    const left = gl + colCells[0][0]
    const right = gl + colCells[colCells.length - 1][0] + colCells[colCells.length - 1][1]
    for (let i = 1; i < colCells.length; i++) {
      const x0 = gl + colCells[i - 1][0] + colCells[i - 1][1]
      rectEl(rec.insp, { x: x0, y: top, w: gl + colCells[i][0] - x0, h: bottom - top }, 'pgx-gap')
    }
    for (let i = 1; i < rowCells.length; i++) {
      const y0 = gt + rowCells[i - 1][0] + rowCells[i - 1][1]
      rectEl(rec.insp, { x: left, y: y0, w: right - left, h: gt + rowCells[i][0] - y0 }, 'pgx-gap')
    }
  }
  tag(rec.insp, b, `${rec.spec.sel || '.container'} ${r1(b.w)} × ${r1(b.h)}`)
}
