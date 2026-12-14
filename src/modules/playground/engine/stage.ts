import { h } from '../../../lib/dom'
import { createSegmented } from '../../../ui'
import { applyStyle, mergeStyle } from './css'
import type { Demo, StageRec, StageSpec } from './types'

/** Пресеты ширины области просмотра. Пустая строка — вся доступная ширина. */
export const VIEW_PRESETS: [string, string][] = [['320', '320'], ['480', '480'], ['768', '768'], ['1024', '1024'], ['', '100%']]
const MIN_VIEW = 120

/** Сцена: подпись, пресеты ширины, рамка с контейнером и его элементами, ручка ширины, панель инспектора. */
export function buildStage(d: Demo, spec: StageSpec, si: number): StageRec {
  const stageEl = h('div', { class: 'pgx-stage' })
  const vpOut = h('output', { class: 'pgx-vp__out' })
  const presets = createSegmented({
    label: 'Ширина области просмотра',
    size: 's',
    options: VIEW_PRESETS,
    onChange: (v) => setView(d, v ? Number(v) : null),
  })
  const head = h('div', { class: 'pgx-stage__head' },
    spec.title ? h('code', { class: 'pgx-stage__title', text: spec.title }) : h('span'),
    h('div', { class: 'pgx-vp' }, h('span', { class: 'pgx-vp__label', text: 'область просмотра' }), vpOut, presets.el))
  const frame = h('div', { class: 'pgx-frame' })
  const ghost = h('div', { class: 'pgx-ghost', 'aria-hidden': 'true' })
  const axes = h('div', { class: 'pgx-axes', 'aria-hidden': 'true' })
  const grid = h('div', { class: 'pgx-container' })
  const insp = h('div', { class: 'pgx-insp', 'aria-hidden': 'true' })
  const handle = h('div', {
    class: 'pgx-handle',
    role: 'separator',
    tabindex: '0',
    'aria-orientation': 'vertical',
    'aria-label': 'Ширина области просмотра',
    'aria-valuemin': MIN_VIEW,
    title: 'Потяни, чтобы изменить ширину области просмотра. Двойной клик возвращает всю ширину. Стрелки меняют ширину на 10px, со Shift на 50px.',
  })
  applyStyle(grid, spec.container)
  grid.addEventListener('click', (e) => { if (e.target === grid) togglePin(d, si, -1) })

  const itemEls = spec.items.map((it, i) => {
    const custom = Boolean(d.def.onItemClick && it.click !== false)
    const el = h('div', {
      class: `pgx-item pgx-tone-${((it.tone ?? i) % 6) + 1}${it.selected ? ' is-selected' : ''}${custom ? ' is-clickable' : ''}`,
      tabindex: '0',
      role: 'button',
    }, it.label ? h('b', { text: it.label }) : null, it.text ? h('span', { text: it.text }) : null)
    applyStyle(el, mergeStyle(it.vstyle, spec.itemsAll, it.style))
    if (it.inner) {
      const ic = h('div', { class: 'pgx-card', text: it.inner.text || '' })
      applyStyle(ic, mergeStyle(it.inner.vstyle, it.inner.style))
      el.append(ic)
    }
    const act = () => {
      if (custom) {
        d.pin = { si, ii: i }
        d.def.onItemClick?.(d.state, i, it)
        d.update()
      } else {
        togglePin(d, si, i)
      }
    }
    el.addEventListener('click', act)
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act() } })
    el.addEventListener('mouseenter', () => { d.hover = { si, ii: i }; d.inspect() })
    el.addEventListener('mouseleave', () => { d.hover = null; d.inspect() })
    grid.append(el)
    return el
  })

  const probe = h('div', { class: 'pgx-probe', 'aria-hidden': 'true' })
  frame.append(ghost, grid, axes, insp, probe, handle)
  const body = h('div', { class: 'pgx-stage__body' }, frame)
  const readout = h('div', { class: 'pgx-readout' })
  stageEl.append(head, body, readout)
  const rec: StageRec = { spec, si, stageEl, body, frame, ghost, axes, grid, insp, probe, readout, handle, itemEls, vpOut, vpSet: presets.set }
  bindHandle(d, rec)
  return rec
}

/** Закрепление: повторный клик по тому же элементу снимает его, ii = -1 — сам контейнер. */
export function togglePin(d: Demo, si: number, ii: number): void {
  const same = d.pin && d.pin.si === si && d.pin.ii === ii
  d.pin = same ? null : { si, ii }
  d.inspect()
}

/** Максимальная ширина рамки: ширина тела сцены без отступов. */
export function maxViewWidth(rec: StageRec): number {
  const cs = getComputedStyle(rec.body)
  return Math.max(MIN_VIEW, rec.body.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0))
}

export function applyView(d: Demo): void {
  for (const rec of d.recs) rec.frame.style.width = d.viewW ? `${d.viewW}px` : `${rec.spec.width ?? 100}%`
}

export function setView(d: Demo, w: number | null): void {
  const max = d.recs.length ? maxViewWidth(d.recs[0]) : Infinity
  d.viewW = w && w < max ? w : null
  applyView(d)
  d.redraw()
}

export function scheduleDraw(d: Demo): void {
  cancelAnimationFrame(d.raf)
  d.raf = requestAnimationFrame(() => d.redraw())
}

/** Ручка справа от рамки: мышь и касание тянут, двойной клик сбрасывает, стрелки двигают на 10px (Shift на 50px). */
function bindHandle(d: Demo, rec: StageRec): void {
  const { handle, frame } = rec
  handle.addEventListener('pointerdown', (e) => {
    e.preventDefault()
    try { handle.setPointerCapture(e.pointerId) } catch { /* синтетическое событие без активного указателя */ }
    handle.classList.add('is-drag')
    const startX = e.clientX
    const startW = frame.getBoundingClientRect().width
    const max = maxViewWidth(rec)
    const move = (ev: PointerEvent) => {
      d.viewW = Math.round(Math.min(max, Math.max(MIN_VIEW, startW + ev.clientX - startX)))
      applyView(d)
      scheduleDraw(d)
    }
    const end = () => {
      handle.classList.remove('is-drag')
      handle.removeEventListener('pointermove', move)
      handle.removeEventListener('pointerup', end)
      handle.removeEventListener('pointercancel', end)
    }
    handle.addEventListener('pointermove', move)
    handle.addEventListener('pointerup', end)
    handle.addEventListener('pointercancel', end)
  })
  handle.addEventListener('dblclick', () => setView(d, null))
  handle.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const cur = frame.getBoundingClientRect().width
    const step = e.shiftKey ? 50 : 10
    setView(d, Math.max(MIN_VIEW, Math.round(cur + (e.key === 'ArrowLeft' ? -step : step))))
  })
}
