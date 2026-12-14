import { h } from '../../lib/dom'

export interface ToggleProps {
  id: string
  /** Подпись как HTML: внутри допустим `<code>`. Строка приходит из кода проекта, не от пользователя. */
  labelHtml: string
  value?: boolean
  onChange: (value: boolean) => void
}

export interface ToggleField {
  el: HTMLElement
  set: (value: boolean) => void
}

/** Переключатель «включено или выключено»: чекбокс с подписью. */
export function createToggle(props: ToggleProps): ToggleField {
  const input = h('input', { id: props.id, class: 'ui-toggle__input', type: 'checkbox' })
  input.addEventListener('change', () => props.onChange(input.checked))
  input.checked = Boolean(props.value)
  const el = h('label', { class: 'ui-toggle', for: props.id }, input, h('span', { class: 'ui-toggle__label', html: props.labelHtml }))
  return { el, set: (v) => { input.checked = v } }
}
