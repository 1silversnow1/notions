import { h } from '../../../lib/dom'
import { gapPx, px } from '../engine/box'
import { applyStyle } from '../engine/css'
import type { StageRec } from '../engine/types'

/** Вычисленные треки: размеры в пикселях и имена линий перед каждым треком. */
export interface Tracks {
  sizes: number[]
  names: string[][]
}

/** Разбор вычисленного `grid-template-columns` или `-rows`: `[a b] 100px [c] 200px`. */
export function parseTracks(v: string): Tracks {
  const sizes: number[] = []
  const names: string[][] = [[]]
  if (!v || v === 'none') return { sizes, names }
  const tokens = v.match(/\[[^\]]*\]|[^\s[\]]+/g) || []
  for (const t of tokens) {
    if (t.startsWith('[')) names[sizes.length].push(...t.slice(1, -1).trim().split(/\s+/).filter(Boolean))
    else { sizes.push(parseFloat(t) || 0); names.push([]) }
  }
  return { sizes, names }
}

/** Разбор `grid-template-areas`: строки из имён областей. */
export function parseAreas(v: string): string[][] {
  if (!v || v === 'none') return []
  return (v.match(/"[^"]*"/g) || []).map((s) => s.slice(1, -1).trim().split(/\s+/))
}

/** Положение треков в ghost-слое: [начало, длина]. */
export type Span = [number, number]

export interface GridInfo {
  cs: CSSStyleDeclaration
  cols: Tracks
  rows: Tracks
  exCols: number
  exRows: number
  collapsed: number
}
export interface GridGeo {
  gl: number
  gt: number
  colCells: Span[]
  rowCells: Span[]
}

/** Координаты линий: середины промежутков между треками и внешние края. */
function lineCoords(cells: Span[]): number[] {
  if (!cells.length) return []
  const xs = [cells[0][0]]
  for (let i = 1; i < cells.length; i++) {
    const prevEnd = cells[i - 1][0] + cells[i - 1][1]
    xs.push((prevEnd + cells[i][0]) / 2)
  }
  const last = cells[cells.length - 1]
  xs.push(last[0] + last[1])
  return xs
}

/**
 * Оверлей Grid: рисует поверх контейнера копию его треков (ghost-сетка), линии с номерами и именами, размеры треков.
 * Размеры берутся из вычисленных стилей, поэтому видно то, что реально посчитал браузер, а не то, что написано в CSS.
 */
export function drawOverlay(rec: StageRec): void {
  const { spec, grid, ghost, probe, body } = rec
  // отступы справа и снизу не зависят от замеров, поэтому ставятся до них: иначе ширина сетки меняется уже после расчёта линий
  body.style.paddingBottom = spec.negLines ? '30px' : '16px'
  body.style.paddingRight = spec.negLines ? '106px' : '82px'
  const cs = getComputedStyle(grid)
  const cols = parseTracks(cs.gridTemplateColumns)
  const rows = parseTracks(cs.gridTemplateRows)

  // probe: невидимая копия сетки с теми же стилями и размером. По ней видно, сколько треков в явной сетке без элементов
  applyStyle(probe, spec.container)
  Object.assign(probe.style, { position: 'absolute', left: '0', top: '0', visibility: 'hidden', pointerEvents: 'none', boxSizing: 'border-box', width: `${grid.offsetWidth}px`, height: `${grid.offsetHeight}px` })
  const pcs = getComputedStyle(probe)
  const exCols = parseTracks(pcs.gridTemplateColumns).sizes.length
  const exRows = parseTracks(pcs.gridTemplateRows).sizes.length

  const autoFit = /auto-fit/.test(String(spec.container['grid-template-columns'] ?? ''))
  let collapsed = 0
  if (autoFit) {
    for (let i = Math.min(exCols, cols.sizes.length) - 1; i >= 0 && cols.sizes[i] === 0; i--) collapsed++
  }
  const shownCols = cols.sizes.slice(0, cols.sizes.length - collapsed)
  const areas = parseAreas(cs.gridTemplateAreas)

  const info: GridInfo = { cs, cols, rows, exCols, exRows, collapsed }
  rec.info = info
  rec.geo = null

  const n = (v: string) => parseFloat(v) || 0
  const gl = grid.offsetLeft + n(cs.borderLeftWidth) + n(cs.paddingLeft)
  const gt = grid.offsetTop + n(cs.borderTopWidth) + n(cs.paddingTop)
  const gw = grid.clientWidth - n(cs.paddingLeft) - n(cs.paddingRight)
  const gh = grid.clientHeight - n(cs.paddingTop) - n(cs.paddingBottom)

  ghost.replaceChildren()
  Object.assign(ghost.style, {
    left: `${gl}px`, top: `${gt}px`, width: `${gw}px`, height: `${gh}px`,
    display: 'grid',
    gridTemplateColumns: shownCols.length ? shownCols.map(px).join(' ') : 'none',
    gridTemplateRows: rows.sizes.length ? rows.sizes.map(px).join(' ') : 'none',
    columnGap: px(gapPx(cs.columnGap)), rowGap: px(gapPx(cs.rowGap)),
    justifyContent: cs.justifyContent, alignContent: cs.alignContent,
  })

  const cellAt: HTMLElement[][] = []
  for (let r = 0; r < rows.sizes.length; r++) {
    cellAt[r] = []
    for (let c = 0; c < shownCols.length; c++) {
      const implicit = r >= exRows || c >= exCols
      const name = areas[r]?.[c]
      const first = name && name !== '.' && !(areas[r][c - 1] === name) && !(areas[r - 1]?.[c] === name)
      const cell = h('div', { class: `pgx-cell${implicit ? ' is-implicit' : ''}` }, first ? h('span', { text: name }) : null)
      cell.style.gridArea = `${r + 1} / ${c + 1}`
      ghost.append(cell)
      cellAt[r][c] = cell
    }
  }
  if (!rows.sizes.length || !shownCols.length) { body.style.paddingTop = ''; return }

  const colCells: Span[] = cellAt[0].map((c) => [c.offsetLeft, c.offsetWidth])
  const rowCells: Span[] = cellAt.map((r) => [r[0].offsetTop, r[0].offsetHeight])
  rec.geo = { gl, gt, colCells, rowCells } satisfies GridGeo
  const xs = lineCoords(colCells)
  const ys = lineCoords(rowCells)
  const top = ys[0]
  const bottom = ys[ys.length - 1]
  const left = xs[0]
  const right = xs[xs.length - 1]

  let maxNames = 0
  xs.forEach((x, i) => {
    const line = h('div', { class: 'pgx-line is-v' })
    Object.assign(line.style, { left: px(x), top: px(top - 6), height: px(bottom - top + 12) })
    ghost.append(line)
    const isLast = i === xs.length - 1
    const num = isLast && collapsed ? Array.from({ length: collapsed + 1 }, (_, k) => i + 1 + k).join('·') : String(i + 1)
    const names = cols.names[i] || []
    maxNames = Math.max(maxNames, names.length)
    const label = h('div', { class: 'pgx-label' }, names.map((nm) => h('span', { class: 'pgx-label__name', text: nm })), h('span', { text: num }))
    Object.assign(label.style, { left: px(x), top: px(top - 8), transform: 'translate(-50%, -100%)' })
    ghost.append(label)
    if (spec.negLines && i <= exCols) {
      const neg = h('div', { class: 'pgx-label is-neg', text: String(i - exCols - 1) })
      Object.assign(neg.style, { left: px(x), top: px(bottom + 8), transform: 'translateX(-50%)' })
      ghost.append(neg)
    }
  })
  colCells.forEach(([x, w], i) => {
    if (w < 56) return
    const s = h('div', { class: `pgx-size${i >= exCols ? ' is-implicit' : ''}`, text: px(shownCols[i]) })
    Object.assign(s.style, { left: px(x + w / 2), top: px(top - 8), transform: 'translate(-50%, -100%)' })
    ghost.append(s)
  })
  ys.forEach((y, i) => {
    const line = h('div', { class: 'pgx-line is-h' })
    Object.assign(line.style, { top: px(y), left: px(left - 6), width: px(right - left + 12) })
    ghost.append(line)
    const label = h('div', { class: 'pgx-label', text: String(i + 1) })
    Object.assign(label.style, { top: px(y), left: px(left - 10), transform: 'translate(-100%, -50%)' })
    ghost.append(label)
    if (spec.negLines && i <= exRows) {
      const neg = h('div', { class: 'pgx-label is-neg', text: String(i - exRows - 1) })
      Object.assign(neg.style, { top: px(y), left: px(right + 26), transform: 'translateY(-50%)' })
      ghost.append(neg)
    }
  })
  rowCells.forEach(([y, hh], i) => {
    if (hh < 14) return
    const s = h('div', { class: `pgx-size${i >= exRows ? ' is-implicit' : ''}`, text: px(rows.sizes[i]) })
    Object.assign(s.style, { left: px(right + (spec.negLines ? 50 : 26)), top: px(y + hh / 2), transform: 'translateY(-50%)' })
    ghost.append(s)
  })
  body.style.paddingTop = `${26 + maxNames * 13 - Math.min(0, top)}px`
}
