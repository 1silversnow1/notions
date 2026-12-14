import { h } from '../../lib/dom'

/** Значение или пара [значение, подпись]. */
export type SegmentedOption = string | [string, string]

export interface SegmentedProps {
  /** Название группы для скринридера. */
  label: string
  options: SegmentedOption[]
  value?: string
  /** `s` — компактный вариант для строк рядом с текстом. */
  size?: 's' | 'm'
  onChange: (value: string) => void
}

export interface SegmentedControl {
  el: HTMLElement
  /** Показывает значение, не вызывая onChange. */
  set: (value: string) => void
}

/**
 * Сегментированный переключатель: один вариант из нескольких, все видны сразу.
 * Радиогруппа с роупинг-табиндексом: Tab входит в группу, стрелки, Home и End переключают значение.
 */
export function createSegmented(props: SegmentedProps): SegmentedControl {
  const root = h('div', { class: 'ui-seg', role: 'radiogroup', 'aria-label': props.label, 'data-size': props.size ?? 'm' })
  const buttons = props.options.map((o) => {
    const [value, label] = Array.isArray(o) ? o : [o, o]
    const b = h('button', { type: 'button', role: 'radio', 'aria-checked': 'false', tabindex: '-1', text: label })
    b.dataset.value = value
    b.addEventListener('click', () => choose(value))
    root.append(b)
    return b
  })

  function set(value: string): void {
    for (const b of buttons) {
      const on = b.dataset.value === value
      b.setAttribute('aria-checked', String(on))
    }
    // без выбранного значения в табличный порядок попадает первая кнопка
    const stop = buttons.find((b) => b.dataset.value === value) ?? buttons[0]
    for (const b of buttons) b.tabIndex = b === stop ? 0 : -1
  }

  function choose(value: string): void {
    set(value)
    props.onChange(value)
  }

  root.addEventListener('keydown', (e) => {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }
    const from = buttons.findIndex((b) => b === document.activeElement)
    if (from < 0) return
    let to = from
    if (e.key in keys) to = (from + keys[e.key] + buttons.length) % buttons.length
    else if (e.key === 'Home') to = 0
    else if (e.key === 'End') to = buttons.length - 1
    else return
    e.preventDefault()
    buttons[to].focus()
    choose(buttons[to].dataset.value ?? '')
  })

  set(props.value ?? '')
  return { el: root, set }
}
