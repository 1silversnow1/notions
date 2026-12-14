/** Создание DOM-элементов из кода без шаблонов: нужно клиентским скриптам, которые строят интерфейс по описанию. */
type Kid = Node | string | number | boolean | null | undefined | Kid[]
export type Props = Record<string, unknown>

function append(el: Element, kid: Kid): void {
  if (kid == null || kid === false || kid === true) return
  if (Array.isArray(kid)) kid.forEach((k) => append(el, k))
  else if (typeof kid === 'object') el.append(kid)
  else el.append(document.createTextNode(String(kid)))
}

function assign(el: Element, props: Props | null | undefined): void {
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v == null || v === false) continue
    if (k === 'class') el.setAttribute('class', String(v))
    else if (k === 'text') el.textContent = String(v)
    else if (k === 'html') el.innerHTML = String(v)
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v as EventListener)
    else el.setAttribute(k, v === true ? '' : String(v))
  }
}

/** h('button', { class: 'x', onclick }, 'текст', вложенный) */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, props?: Props | null, ...kids: Kid[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag)
  assign(el, props)
  kids.forEach((k) => append(el, k))
  return el
}

const SVGNS = 'http://www.w3.org/2000/svg'

/** То же для SVG-элементов. */
export function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs?: Props | null, text?: string): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVGNS, tag)
  for (const [k, v] of Object.entries(attrs ?? {})) el.setAttribute(k, String(v))
  if (text != null) el.textContent = text
  return el
}

export const esc = (s: unknown): string => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
