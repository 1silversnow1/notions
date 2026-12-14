import { h } from '../../lib/dom'

export interface ButtonProps {
  label: string
  onClick: () => void
}

/** Обычная кнопка действия. */
export function createButton(props: ButtonProps): HTMLButtonElement {
  return h('button', { class: 'ui-button', type: 'button', text: props.label, onclick: props.onClick })
}

export interface CopyButtonProps {
  /** Что копировать: функция, потому что текст меняется, а кнопка живёт долго. */
  getText: () => string
  /** Вызывается, если буфер обмена недоступен: например, выделить текст, чтобы пользователь нажал Ctrl+C. */
  onFallback?: () => void
  label?: string
  doneLabel?: string
}

/** Копирует текст в буфер. Без доступа к буферу вызывает onFallback. */
export function createCopyButton(props: CopyButtonProps): HTMLButtonElement {
  const label = props.label ?? 'Копировать'
  const btn = h('button', { class: 'ui-button ui-button--copy', type: 'button', text: label })
  let timer: number | undefined
  const done = () => {
    btn.textContent = props.doneLabel ?? 'Скопировано'
    clearTimeout(timer)
    timer = window.setTimeout(() => { btn.textContent = label }, 1400)
  }
  const fallback = () => props.onFallback?.()
  btn.addEventListener('click', () => {
    try {
      navigator.clipboard.writeText(props.getText()).then(done, fallback)
    } catch { fallback() }
  })
  return btn
}
