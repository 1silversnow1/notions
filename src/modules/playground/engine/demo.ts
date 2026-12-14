import { h } from '../../../lib/dom'
import { buildControls, refreshControls } from './controls'
import { renderCode } from './code-panel'
import { highlightCss } from './css'
import { inspectNow, isShown, layoutSig, drawInspect } from './inspect'
import { applyView, buildStage, maxViewWidth, scheduleDraw } from './stage'
import type { Demo, DemoDef, Domain } from './types'

/** Рабочий экземпляр демо из описания. Описание остаётся общим и неизменным, состояние у каждой песочницы своё. */
export function createDemo(def: DemoDef, domain: Domain, uid: string): Demo {
  const d: Demo = {
    def,
    id: def.id,
    uid,
    domain,
    state: structuredClone(def.state ?? {}),
    controls: [],
    controlDefs: [...(def.controls ?? [])],
    groupEls: [],
    stages: def.stages ?? (() => []),
    recs: [],
    specs: [],
    viewW: null,
    pin: null,
    hover: null,
    raf: 0,
    built: false,
    section: h('section', { class: 'pgx-demo' }),
    stagesEl: h('div', { class: 'pgx-stages' }),
    extraEl: h('div', { class: 'pgx-extra' }),
    codeSlot: h('div', { class: 'pgx-code' }),
    update: () => update(d),
    redraw: () => drawAll(d),
    inspect: () => inspectNow(d),
  }
  if (!def.static) domain.prepare(d)
  return d
}

/** Собирает разметку раздела: заголовок, вступление, сцена с контролами и кодом, заметки. Рисует только каркас. */
export function buildDemo(d: Demo): void {
  const { def } = d
  const section = d.section
  section.append(h('p', { class: 'pgx-title', html: def.title }))
  if (def.lead) section.append(h('p', { class: 'pgx-lead', html: def.lead }))
  if (def.video) section.append(h('p', { class: 'pgx-video', html: def.video }))
  if (def.static) {
    const items = def.static.items
    section.append(def.static.kind === 'list'
      ? h('ul', { class: 'pgx-notes' }, items.map((t) => h('li', { html: String(t) })))
      : h('dl', { class: 'pgx-gloss' }, (items as [string, string][]).map(([t, text]) => h('div', {}, h('dt', { text: t }), h('dd', { html: text })))))
  } else {
    const col = h('div', { class: 'pgx-stage-col' }, h('div', { class: 'pgx-stage-col__in' }, d.stagesEl, def.extra ? d.extraEl : null))
    section.append(h('div', { class: 'pgx-pg' }, d.codeSlot, buildControls(d), col))
    let lastW = 0
    const ro = new ResizeObserver((entries) => {
      const w = Math.round(entries[0].contentRect.width)
      if (w === lastW) return
      lastW = w
      scheduleDraw(d)
    })
    ro.observe(col)
  }
  if (def.notes) section.append(h('ul', { class: 'pgx-notes' }, def.notes.map((n) => h('li', { html: n }))))
}

/** Пересобирает сцены по состоянию. Вызывается при любом изменении контролов. */
export function update(d: Demo): void {
  const specs = d.stages(d.state)
  d.hover = null
  d.recs = specs.map((spec, si) => buildStage(d, spec, si))
  if (d.pin && (!d.recs[d.pin.si] || d.pin.ii >= d.recs[d.pin.si].itemEls.length)) d.pin = null
  d.stagesEl.replaceChildren(...d.recs.map((r) => r.stageEl))
  d.specs = specs
  renderCode(d, true)
  refreshControls(d)
  applyView(d)
  drawAll(d)
}

/** Рисует оверлей и инспектор по текущей раскладке. Не рисует, пока демо скрыто. */
export function drawAll(d: Demo, pass = 0): void {
  if (!isShown(d)) return
  if (d.viewW && d.recs.length && d.viewW > maxViewWidth(d.recs[0])) { d.viewW = null; applyView(d) }
  for (const rec of d.recs) {
    d.domain.drawOverlay(rec)
    const w = Math.round(rec.frame.getBoundingClientRect().width)
    rec.vpOut.textContent = `${w}px`
    rec.vpSet(d.viewW ? String(d.viewW) : '')
    rec.handle.setAttribute('aria-valuenow', String(w))
  }
  const sig = layoutSig(d)
  drawInspect(d)
  if (d.def.extra) {
    d.extraEl.replaceChildren()
    for (const part of d.def.extra(d.state, d.recs) || []) {
      if (typeof part === 'string') d.extraEl.append(h('p', { html: part }))
      else if (part && part.code != null) d.extraEl.append(h('pre', { class: 'pgx-extra__code', html: highlightCss(part.code) }))
    }
  }
  // панели под сценой могли сдвинуть сетку, тогда линии рисуются заново, но не больше трёх раз подряд
  if (pass < 3) requestAnimationFrame(() => { if (isShown(d) && layoutSig(d) !== sig) drawAll(d, pass + 1) })
}
