import { h } from '../../../lib/dom'
import type { StageRec } from './types'

/** Замеры и рисование прямоугольников для оверлея и инспектора. Все координаты считаются от рамки сцены. */
export interface Rect { x: number; y: number; w: number; h: number }
export interface Edges { t: number; r: number; b: number; l: number }

export const px = (n: number): string => `${Math.round(n * 10) / 10}px`
export const r1 = (v: number): number => Math.round(v * 10) / 10
export const gapPx = (v: string): number => (v === 'normal' || !v ? 0 : parseFloat(v) || 0)

/** Четыре стороны свойства одним значением: `8px`, `8px 16px` или все четыре. */
export function sides(cs: CSSStyleDeclaration, prop: string, suffix = ''): string {
  const v = (['top', 'right', 'bottom', 'left'] as const).map((s) => r1(parseFloat(cs.getPropertyValue(`${prop}-${s}${suffix}`)) || 0))
  const [t, r, b, l] = v
  if (t === r && r === b && b === l) return `${t}px`
  if (t === b && r === l) return `${t}px ${r}px`
  return v.map((x) => `${x}px`).join(' ')
}

export function edges(cs: CSSStyleDeclaration, prop: string, suffix = ''): Edges {
  const g = (s: string) => parseFloat(cs.getPropertyValue(`${prop}-${s}${suffix}`)) || 0
  return { t: g('top'), r: g('right'), b: g('bottom'), l: g('left') }
}

export const shrink = (r: Rect, e: Edges): Rect => ({ x: r.x + e.l, y: r.y + e.t, w: r.w - e.l - e.r, h: r.h - e.t - e.b })
export const grow = (r: Rect, e: Edges): Rect => ({ x: r.x - e.l, y: r.y - e.t, w: r.w + e.l + e.r, h: r.h + e.t + e.b })

/** Прямоугольник элемента в координатах рамки сцены. */
export function frameRect(rec: StageRec, el: Element): Rect {
  const fr = rec.frame.getBoundingClientRect()
  const r = el.getBoundingClientRect()
  return { x: r.left - fr.left, y: r.top - fr.top, w: r.width, h: r.height }
}

export function rectEl(layer: HTMLElement, r: Rect, cls: string): void {
  if (r.w <= 0.5 || r.h <= 0.5) return
  const el = h('div', { class: `pgx-bm ${cls}` })
  Object.assign(el.style, { left: px(r.x), top: px(r.y), width: px(r.w), height: px(r.h) })
  layer.append(el)
}

/** Рамка между внешним и внутренним прямоугольниками: четыре полосы. */
export function ring(layer: HTMLElement, outer: Rect, inner: Rect, cls: string): void {
  rectEl(layer, { x: outer.x, y: outer.y, w: outer.w, h: inner.y - outer.y }, cls)
  rectEl(layer, { x: outer.x, y: inner.y + inner.h, w: outer.w, h: outer.y + outer.h - inner.y - inner.h }, cls)
  rectEl(layer, { x: outer.x, y: inner.y, w: inner.x - outer.x, h: inner.h }, cls)
  rectEl(layer, { x: inner.x + inner.w, y: inner.y, w: outer.x + outer.w - inner.x - inner.w, h: inner.h }, cls)
}

/** Тёмная подпись с размерами над прямоугольником. */
export function tag(layer: HTMLElement, r: Rect, text: string): void {
  const t = h('div', { class: 'pgx-bm-tag', text })
  Object.assign(t.style, { left: px(Math.max(0, r.x)), top: px(r.y) })
  layer.append(t)
}

/** Строка «ключ: значение» инспектора, у ключа может быть цветной квадрат. */
export function kv(key: string, value: Node | string, swatch?: string): HTMLElement[] {
  return [
    h('span', { class: 'pgx-insp__k' }, swatch ? h('i', { style: `background: var(${swatch})` }) : null, key),
    h('span', { class: 'pgx-insp__v' }, value),
  ]
}

/** Заголовок блока инспектора: имя и размеры. */
export function inspTitle(name: string, dim: string): HTMLElement {
  return h('div', { class: 'pgx-insp__title' }, h('span', { text: name }), h('span', { class: 'pgx-insp__dim', text: dim }))
}

/** Содержимое элемента без padding и border, для строки content. */
export function contentSize(el: Element, b: Rect): string {
  const cs = getComputedStyle(el)
  const pad = edges(cs, 'padding')
  const bd = edges(cs, 'border', '-width')
  return `${r1(b.w - pad.l - pad.r - bd.l - bd.r)} × ${r1(b.h - pad.t - pad.b - bd.t - bd.b)}`
}

/** Общая часть блока элемента: margin, border, padding, content. */
export function boxRows(el: Element, b: Rect): HTMLElement[] {
  const cs = getComputedStyle(el)
  return [
    ...kv('margin', sides(cs, 'margin'), '--pgx-margin'),
    ...kv('border', sides(cs, 'border', '-width'), '--pgx-border'),
    ...kv('padding', sides(cs, 'padding'), '--pgx-padding'),
    ...kv('content', contentSize(el, b), '--pgx-content'),
  ]
}
