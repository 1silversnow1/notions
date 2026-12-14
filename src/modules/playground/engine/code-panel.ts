import { h } from '../../../lib/dom'
import { createCopyButton, createTabs } from '../../../ui'
import { highlightCss, highlightHtml, stageCss, stageHtml } from './css'
import type { Demo } from './types'

type CodeTab = 'css' | 'html'
const KEY = 'notions-playground-code-tab'

let current: CodeTab = 'css'
try { if (localStorage.getItem(KEY) === 'html') current = 'html' } catch { /* без localStorage остаётся CSS */ }

const listeners = new Set<() => void>()
/** Подписка на смену вкладки: выбор в одной песочнице меняет вкладку во всех. */
export function onCodeTab(cb: () => void): void { listeners.add(cb) }

function setCodeTab(tab: CodeTab): void {
  current = tab
  try { localStorage.setItem(KEY, tab) } catch { /* вкладка просто не запомнится */ }
  listeners.forEach((cb) => cb())
}

/** Выделяет содержимое узла: запасной путь, когда буфер обмена недоступен. */
function selectNode(node: Node): void {
  const range = document.createRange()
  range.selectNodeContents(node)
  const sel = getSelection()
  sel?.removeAllRanges()
  sel?.addRange(range)
}

/** Панель кода под сценой: вкладки CSS и HTML, подсказка, копирование. Код собирается из текущих значений. */
export function renderCode(d: Demo, keepScroll: boolean): void {
  const html = current === 'html'
  const code = d.specs.map(html ? stageHtml : stageCss).join('\n\n')
  const tabs = createTabs({
    label: 'Язык кода',
    items: [{ id: 'css', label: 'CSS' }, { id: 'html', label: 'HTML' }],
    value: current,
    onChange: (id) => setCodeTab(id as CodeTab),
  })
  const hint = h('span', {
    class: 'pgx-code__hint',
    text: html ? d.domain.hints.html : 'Правила контейнера и его элементов. Свойства со значением по умолчанию не показаны.',
  })
  const pre = h('pre', { class: 'pgx-code__pre', tabindex: '0', html: html ? highlightHtml(code) : highlightCss(code) })
  const scroll = h('div', { class: 'pgx-code__scroll' }, pre)
  const refocus = Boolean(document.activeElement?.closest('.ui-tabs') && d.codeSlot.contains(document.activeElement))
  const prev = d.codeSlot.querySelector('.pgx-code__scroll')
  const top = keepScroll && prev ? prev.scrollTop : 0
  d.codeSlot.replaceChildren(h('div', { class: 'pgx-code__bar' }, tabs.el, hint, createCopyButton({ getText: () => code, onFallback: () => selectNode(pre) })), scroll)
  scroll.scrollTop = top
  // перерисовка заменила вкладки: фокус возвращается на выбранную, чтобы стрелки продолжали работать
  if (refocus) tabs.el.querySelector<HTMLElement>('[aria-selected="true"]')?.focus()
}
