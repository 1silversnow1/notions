import type { Demo, Domain } from '../engine/types'
import { drawOverlay } from './geometry'
import { containerBlock, drawContainerBox, itemBlock } from './inspect'

/** Демо без `noSize` получают общий размер всех элементов сетки. */
function prepare(d: Demo): void {
  if (d.def.noSize) return
  Object.assign(d.state, { _w: '', _h: '' })
  d.controlDefs.push(
    { group: 'Размер всех элементов', id: '_w', type: 'text', label: 'width', prop: 'width', chips: ['auto', '80px', '120px', '50%', 'max-content'] },
    { group: 'Размер всех элементов', id: '_h', type: 'text', label: 'height', prop: 'height', chips: ['auto', '60px', '100px', '100%'] },
    { group: 'Размер всех элементов', id: '_sizeNote', type: 'note', text: () => 'Применяется к каждому элементу сетки. Проценты считаются от ячейки или области элемента, а не от контейнера.' },
  )
  const base = d.stages
  d.stages = (s) => base(s).map((spec) => ({ ...spec, itemsAll: { width: s._w, height: s._h } }))
}

/** Раскладка Grid для движка: оверлей из линий и размеров треков, инспектор с занятыми колонками и строками. */
export const gridDomain: Domain = {
  kind: 'grid',
  prepare,
  drawOverlay,
  containerBlock,
  itemBlock,
  drawContainerBox,
  layoutSig: (r) => getComputedStyle(r.grid).gridTemplateColumns,
  hints: {
    inspect: 'Наведи на элемент или кликни по нему, чтобы увидеть его размеры, margin, border и padding. Клик по пустому месту сетки подсвечивает padding и gap контейнера.',
    html: 'Приблизительная разметка. Элементы сетки — прямые дети контейнера, классы те же, что в CSS.',
  },
}
