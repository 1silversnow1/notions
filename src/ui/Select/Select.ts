import { h } from '../../lib/dom'

/** Значение или пара [значение, подпись]. Пустая строка без подписи показывается как «не задано». */
export type SelectOption = string | [string, string]
export interface SelectGroup {
  label: string
  options: SelectOption[]
}

export interface SelectProps {
  id: string
  label: string
  /** Плоский список или группы с заголовками. */
  options: SelectOption[] | SelectGroup[]
  value?: string
  emptyLabel?: string
  onChange: (value: string) => void
}

export interface SelectField {
  el: HTMLElement
  input: HTMLSelectElement
  set: (value: string) => void
}

const isGroup = (o: SelectOption | SelectGroup): o is SelectGroup => typeof o === 'object' && !Array.isArray(o)

/** Выпадающий список с подписью. Родной select, поэтому клавиатура и мобильные пикеры работают сами. */
export function createSelect(props: SelectProps): SelectField {
  const input = h('select', { id: props.id, class: 'ui-select__input' })
  const empty = props.emptyLabel ?? '— не задано —'
  const option = (o: SelectOption) => {
    const [value, label] = Array.isArray(o) ? o : [o, o === '' ? empty : o]
    return h('option', { value, text: label })
  }
  for (const o of props.options as (SelectOption | SelectGroup)[]) {
    if (isGroup(o)) input.append(h('optgroup', { label: o.label }, o.options.map(option)))
    else input.append(option(o))
  }
  input.addEventListener('change', () => props.onChange(input.value))
  if (props.value != null) input.value = props.value
  const el = h('div', { class: 'ui-select' }, h('label', { class: 'ui-select__label', for: props.id, text: props.label }), input)
  return { el, input, set: (v) => { input.value = v } }
}
