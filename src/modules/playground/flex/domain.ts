import { mergeStyle } from '../engine/css'
import type { Demo, Domain, StageRec } from '../engine/types'
import { drawOverlay } from './geometry'
import { containerBlock, drawContainerBox, itemBlock } from './inspect'

/** Каждому демо Flexbox добавляет переключатели подсказок на сцене и, если нужно, общий размер элементов. */
function prepare(d: Demo): void {
  const v = { axes: true, free: false, lines: false, ...(d.def.view ?? {}) }
  Object.assign(d.state, { _axes: v.axes, _free: v.free, _lines: v.lines, _w: '', _h: '' })
  d.controlDefs.push(
    { group: 'Подсказки на сцене', id: '_axes', type: 'toggle', label: 'Оси <code>main</code> и <code>cross</code>' },
    { group: 'Подсказки на сцене', id: '_free', type: 'toggle', label: 'Свободное место по главной оси' },
    { group: 'Подсказки на сцене', id: '_lines', type: 'toggle', label: 'Строки flex (flex lines)' },
  )
  if (!d.def.noSize) {
    d.controlDefs.push(
      { group: 'Размер всех элементов', id: '_w', type: 'text', label: 'width', prop: 'width', chips: ['auto', '80px', '120px', '50%', 'max-content'] },
      { group: 'Размер всех элементов', id: '_h', type: 'text', label: 'height', prop: 'height', chips: ['auto', '60px', '100px', '100%'] },
      { group: 'Размер всех элементов', id: '_sizeNote', type: 'note', text: () => 'Применяется к каждому flex-элементу. <code>width</code> работает как базовый размер при <code>flex-basis: auto</code>, а заданная <code>height</code> отключает растяжение по поперечной оси.' },
    )
  }
  const base = d.stages
  d.stages = (s) => base(s).map((spec) => ({
    ...spec,
    itemsAll: mergeStyle(spec.itemsAll, { width: s._w, height: s._h }),
    show: { axes: s._axes, free: s._free, lines: s._lines },
  }))
}

/** Раскладка Flexbox для движка: оверлей из осей и строк, инспектор с flex-значениями. */
export const flexDomain: Domain = {
  kind: 'flex',
  prepare,
  drawOverlay,
  containerBlock,
  itemBlock,
  drawContainerBox,
  layoutSig: (r: StageRec) => r.itemEls.map((e) => { const b = e.getBoundingClientRect(); return `${Math.round(b.left)},${Math.round(b.top)},${Math.round(b.width)}` }).join(';'),
  hints: {
    inspect: 'Наведи на элемент или кликни по нему, чтобы увидеть его размеры, margin, border, padding и flex-значения. Клик по пустому месту контейнера подсвечивает padding и gap.',
    html: 'Приблизительная разметка. Элементы flex — прямые дети контейнера, классы те же, что в CSS.',
  },
}
