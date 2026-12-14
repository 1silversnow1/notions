import { h } from '../../lib/dom'

export interface TabsProps {
  label: string
  items: { id: string; label: string }[]
  value: string
  onChange: (id: string) => void
}

export interface TabsControl {
  el: HTMLElement
  set: (id: string) => void
}

/** Ряд вкладок: роли tablist и tab, стрелки переключают, Tab выходит из ряда. Панели вкладок рисует вызывающий код. */
export function createTabs(props: TabsProps): TabsControl {
  const root = h('div', { class: 'ui-tabs', role: 'tablist', 'aria-label': props.label })
  const tabs = props.items.map((it) => {
    const b = h('button', { class: 'ui-tabs__tab', type: 'button', role: 'tab', text: it.label, 'aria-selected': 'false', tabindex: '-1' })
    b.dataset.id = it.id
    b.addEventListener('click', () => choose(it.id))
    root.append(b)
    return b
  })
  function set(id: string): void {
    for (const b of tabs) {
      const on = b.dataset.id === id
      b.setAttribute('aria-selected', String(on))
      b.tabIndex = on ? 0 : -1
    }
  }
  function choose(id: string): void {
    set(id)
    props.onChange(id)
  }
  root.addEventListener('keydown', (e) => {
    const from = tabs.findIndex((b) => b === document.activeElement)
    if (from < 0) return
    let to = from
    if (e.key === 'ArrowRight') to = (from + 1) % tabs.length
    else if (e.key === 'ArrowLeft') to = (from - 1 + tabs.length) % tabs.length
    else if (e.key === 'Home') to = 0
    else if (e.key === 'End') to = tabs.length - 1
    else return
    e.preventDefault()
    tabs[to].focus()
    choose(tabs[to].dataset.id ?? '')
  })
  set(props.value)
  return { el: root, set }
}
