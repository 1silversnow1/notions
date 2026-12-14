import { h } from '../../lib/dom'

export interface RangeProps {
  id: string
  label: string
  min: number
  max: number
  step?: number
  /** Единица после числа в подписи справа: `px`. */
  unit?: string
  value?: number
  onChange: (value: number) => void
}

export interface RangeField {
  el: HTMLElement
  set: (value: number) => void
}

/** Ползунок с подписью и текущим значением справа. */
export function createRange(props: RangeProps): RangeField {
  const input = h('input', { id: props.id, class: 'ui-range__input', type: 'range', min: props.min, max: props.max, step: props.step ?? 1 })
  const out = h('output', { class: 'ui-range__value', for: props.id })
  const unit = props.unit ?? ''
  function set(v: number): void {
    input.value = String(v)
    out.textContent = `${v}${unit}`
  }
  input.addEventListener('input', () => {
    const v = Number(input.value)
    out.textContent = `${v}${unit}`
    props.onChange(v)
  })
  set(props.value ?? props.min)
  const el = h('div', { class: 'ui-range' }, h('label', { class: 'ui-range__label', for: props.id, text: props.label }), h('div', { class: 'ui-range__row' }, input, out))
  return { el, set }
}
