import { h } from '../../lib/dom'

export interface TextChip {
  label: string
  value: string
}

export interface TextFieldProps {
  id: string
  label: string
  multiline?: boolean
  rows?: number
  /** Готовые значения под полем: клик подставляет значение. */
  chips?: (string | TextChip)[]
  value?: string
  onInput: (value: string) => void
  onChip?: (chip: TextChip) => void
}

export interface TextField {
  el: HTMLElement
  input: HTMLInputElement | HTMLTextAreaElement
  set: (value: string) => void
  /** Пустая строка или null убирает сообщение об ошибке. */
  setError: (message: string | null) => void
}

/** Текстовое поле с готовыми значениями-чипами и сообщением об ошибке. */
export function createTextField(props: TextFieldProps): TextField {
  const input = props.multiline
    ? h('textarea', { id: props.id, class: 'ui-text__input', rows: props.rows ?? 4, spellcheck: 'false' })
    : h('input', { id: props.id, class: 'ui-text__input', type: 'text', spellcheck: 'false', autocomplete: 'off' })
  input.addEventListener('input', () => props.onInput(input.value))
  const err = h('div', { class: 'ui-text__error', hidden: true, role: 'alert' })
  const chips = props.chips
    ? h('div', { class: 'ui-text__chips' }, props.chips.map((c) => {
      const chip = typeof c === 'string' ? { label: c, value: c } : c
      return h('button', { class: 'ui-text__chip', type: 'button', text: chip.label, title: chip.value, onclick: () => props.onChip?.(chip) })
    }))
    : null
  const el = h('div', { class: 'ui-text', 'data-invalid': 'false' }, h('label', { class: 'ui-text__label', for: props.id, text: props.label }), input, chips, err)
  input.value = props.value ?? ''
  return {
    el,
    input,
    set: (v) => { if (input !== document.activeElement) input.value = v },
    setError: (m) => {
      el.dataset.invalid = String(Boolean(m))
      err.hidden = !m
      err.textContent = m ?? ''
    },
  }
}
