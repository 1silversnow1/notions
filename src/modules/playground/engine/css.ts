import type { ItemSpec, StageSpec, Style } from './types'
import { esc } from '../../../lib/dom'

export const isSet = (v: unknown): boolean => v != null && v !== ''

/** Принимает ли браузер значение свойства. Пустое значение считается принятым. */
export function supports(prop: string, value: unknown): boolean {
  if (!isSet(value)) return true
  try { return CSS.supports(prop, String(value).replace(/\s+/g, ' ')) } catch { return true }
}

/** Склеивает наборы стилей, пустые значения пропускает: последний заданный побеждает. */
export function mergeStyle(...parts: (Style | undefined)[]): Style {
  const out: Style = {}
  for (const p of parts) for (const [k, v] of Object.entries(p ?? {})) if (isSet(v)) out[k] = v
  return out
}

/** Ставит стиль на элемент, пустые значения пропускает. */
export function applyStyle(el: HTMLElement, style: Style | undefined): void {
  el.removeAttribute('style')
  for (const [k, v] of Object.entries(style ?? {})) if (isSet(v)) el.style.setProperty(k, String(v))
}

/* ---------- CSS из описания сцены ---------- */

function ruleText(sel: string, style: Style | undefined, comment?: string): string {
  const lines: string[] = []
  if (comment) lines.push(`/* ${comment} */`)
  lines.push(`${sel} {`)
  for (const [k, v] of Object.entries(style ?? {})) {
    if (!isSet(v)) continue
    const s = String(v).trim()
    if (s.includes('\n')) {
      lines.push(`    ${k}:`)
      const parts = s.split('\n').map((p) => p.trim()).filter(Boolean)
      parts.forEach((p, i) => lines.push(`        ${p}${i === parts.length - 1 ? ';' : ''}`))
    } else {
      lines.push(`    ${k}: ${s};`)
    }
  }
  lines.push('}')
  return lines.join('\n')
}

const hasStyle = (s: Style | undefined) => Object.values(s ?? {}).some(isSet)

/** CSS сцены: правило контейнера, правило `> *`, правила элементов с уникальными селекторами. */
export function stageCss(spec: StageSpec): string {
  const sel = spec.sel || '.container'
  const out = [ruleText(sel, spec.container, spec.comment)]
  if (hasStyle(spec.itemsAll)) out.push(ruleText(`${sel} > *`, spec.itemsAll))
  const seen = new Set<string>()
  for (const it of spec.items) {
    if (it.sel && !seen.has(it.sel) && hasStyle(it.style)) {
      seen.add(it.sel)
      out.push(ruleText(it.sel, it.style))
    }
    if (it.inner?.sel && !seen.has(it.inner.sel) && hasStyle(it.inner.style)) {
      seen.add(it.inner.sel)
      out.push(ruleText(it.inner.sel, it.inner.style))
    }
  }
  return out.join('\n\n')
}

const cls = (sel: string | null | undefined) => String(sel || '').replace(/^\./, '')
const short = (t: string, n = 42) => (t.length > n ? `${t.slice(0, n - 1)}…` : t)

function itemHtml(it: ItemSpec, i: number): string[] {
  const label = it.label && it.label[0] !== '.' ? it.label : ''
  const text = it.text && it.text[0] !== '.' ? it.text : ''
  const c = it.sel ? cls(it.sel) : 'item'
  if (it.inner) {
    return [
      `    <div class="${c}">`,
      `        <div class="${cls(it.inner.sel) || 'card'}">${short(it.inner.text || '')}</div>`,
      '    </div>',
    ]
  }
  return [`    <div class="${c}">${short(text || label || String(i + 1))}</div>`]
}

/** Приблизительная разметка сцены: контейнер и прямые дети с теми же классами, что в CSS. */
export function stageHtml(spec: StageSpec): string {
  return [`<div class="${cls(spec.sel) || 'container'}">`, ...spec.items.flatMap(itemHtml), '</div>'].join('\n')
}

/* ---------- подсветка ---------- */

/** Подсветка CSS: селекторы, свойства, значения и комментарии. Возвращает безопасный HTML. */
export function highlightCss(code: string): string {
  return code.split('\n').map((line) => {
    if (/^\s*\/\*/.test(line)) return `<span class="pgx-t-com">${esc(line)}</span>`
    if (/\{\s*$/.test(line)) return `<span class="pgx-t-sel">${esc(line.replace(/\s*\{\s*$/, ''))}</span> {`
    if (/^\s*\}\s*$/.test(line)) return esc(line)
    const m = line.match(/^(\s*)([a-z-]+)(:)(.*)$/)
    if (m) return `${m[1]}<span class="pgx-t-prop">${m[2]}</span>:<span class="pgx-t-val">${esc(m[4])}</span>`
    return `<span class="pgx-t-val">${esc(line)}</span>`
  }).join('\n')
}

/** Подсветка простого HTML: теги и атрибуты. */
export function highlightHtml(code: string): string {
  return code.split('\n').map((line) => esc(line).replace(
    /&lt;(\/?)([a-z0-9-]+)((?:\s+[a-z-]+="[^"]*")*)\s*(\/?)&gt;/g,
    (_m, sl: string, tagName: string, attrs: string, self: string) => {
      const a = attrs.replace(/\s+([a-z-]+)="([^"]*)"/g, (_mm, n: string, v: string) => ` <span class="pgx-t-prop">${n}</span>=<span class="pgx-t-val">"${v}"</span>`)
      return `&lt;${sl}<span class="pgx-t-sel">${tagName}</span>${a}${self}&gt;`
    },
  )).join('\n')
}
