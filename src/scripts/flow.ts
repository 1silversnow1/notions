/**
 * Оживляет компонент Flow: вкладки сценариев, переход по шагам, линии между узлами.
 * Линии рисуются в SVG поверх CSS-сетки по реальным размерам узлов.
 */
const NS = 'http://www.w3.org/2000/svg'

function drawLines(scenario: HTMLElement, current: number) {
  const stage = scenario.querySelector<HTMLElement>('.flow__stage')
  const svg = stage?.querySelector<SVGSVGElement>('.flow__lines')
  if (!stage || !svg) return
  const nodes = [...stage.querySelectorAll<HTMLElement>('.flow__node')]
  const origin = stage.getBoundingClientRect()

  svg.setAttribute('width', String(stage.scrollWidth))
  svg.setAttribute('height', String(stage.scrollHeight))
  svg.replaceChildren()

  const defs = document.createElementNS(NS, 'defs')
  defs.innerHTML =
    '<marker id="flow-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z" fill="context-stroke"/></marker>'
  svg.append(defs)

  const box = (el: HTMLElement) => {
    const r = el.getBoundingClientRect()
    const left = r.left - origin.left + stage.scrollLeft
    const top = r.top - origin.top + stage.scrollTop
    return { left, top, right: left + r.width, bottom: top + r.height, cx: left + r.width / 2, cy: top + r.height / 2 }
  }

  for (let i = 0; i < nodes.length - 1; i++) {
    const a = box(nodes[i])
    const b = box(nodes[i + 1])
    const sameRow = Math.abs(a.cy - b.cy) < 4
    const d = sameRow
      ? `M${a.right} ${a.cy} H${b.left}`
      : `M${a.right} ${a.cy} H${b.cx} V${b.cy > a.cy ? b.top : b.bottom}`
    const path = document.createElementNS(NS, 'path')
    path.setAttribute('d', d)
    path.setAttribute('marker-end', 'url(#flow-arrow)')
    if (i + 1 === current) path.setAttribute('data-active', '')
    svg.append(path)
  }
}

function initFlow(flow: HTMLElement) {
  const scenarios = [...flow.querySelectorAll<HTMLElement>('.flow__scenario')]
  const tabs = [...flow.querySelectorAll<HTMLButtonElement>('.flow__tab')]
  const state = new Map<HTMLElement, number>(scenarios.map((s) => [s, 0]))

  const show = (scenario: HTMLElement, step: number) => {
    const count = scenario.querySelectorAll('.flow__step').length
    const next = Math.max(0, Math.min(count - 1, step))
    state.set(scenario, next)
    scenario.querySelectorAll<HTMLElement>('.flow__step').forEach((el, i) => { el.hidden = i !== next })
    scenario.querySelectorAll<HTMLElement>('.flow__node, .flow__dot').forEach((el) => {
      if (Number(el.dataset.step) === next) el.setAttribute('aria-current', 'step')
      else el.removeAttribute('aria-current')
    })
    scenario.querySelector<HTMLButtonElement>('[data-prev]')!.disabled = next === 0
    scenario.querySelector<HTMLButtonElement>('[data-next]')!.disabled = next === count - 1
    drawLines(scenario, next)
  }

  const activate = (id: string) => {
    tabs.forEach((tab) => tab.setAttribute('aria-selected', String(tab.dataset.scenario === id)))
    scenarios.forEach((s) => { s.hidden = s.dataset.scenario !== id })
    const active = scenarios.find((s) => s.dataset.scenario === id)
    if (active) show(active, state.get(active) ?? 0)
  }

  tabs.forEach((tab) => tab.addEventListener('click', () => activate(tab.dataset.scenario ?? '')))

  scenarios.forEach((scenario) => {
    scenario.addEventListener('click', (event) => {
      const target = event.target as HTMLElement
      const step = target.closest<HTMLElement>('.flow__node, .flow__dot')
      if (step) return show(scenario, Number(step.dataset.step))
      if (target.closest('[data-prev]')) return show(scenario, (state.get(scenario) ?? 0) - 1)
      if (target.closest('[data-next]')) return show(scenario, (state.get(scenario) ?? 0) + 1)
    })
  })

  const first = scenarios[0]
  if (first) show(first, 0)
  new ResizeObserver(() => {
    const active = scenarios.find((s) => !s.hidden)
    if (active) drawLines(active, state.get(active) ?? 0)
  }).observe(flow)
}

export function initFlows() {
  document.querySelectorAll<HTMLElement>('[data-flow]').forEach(initFlow)
}
