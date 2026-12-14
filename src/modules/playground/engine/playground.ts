import { h } from '../../../lib/dom'
import { createSelect } from '../../../ui'
import { renderCode, onCodeTab } from './code-panel'
import { buildDemo, createDemo } from './demo'
import type { Demo, DemoDef, DemoGroup, Domain } from './types'

let counter = 0

/** Список демо по группам, в порядке появления. */
export function groupDemos(demos: DemoDef[]): DemoGroup[] {
  const groups: DemoGroup[] = []
  for (const demo of demos) {
    let g = groups.find((x) => x.title === demo.group)
    if (!g) groups.push((g = { title: demo.group, demos: [] }))
    g.demos.push(demo)
  }
  return groups
}

/**
 * Песочница в корневом элементе: выбор демо, сцена с контролами, код.
 * Демо создаются при первом показе и хранят своё состояние, пока песочница жива.
 */
export function mountPlayground(root: HTMLElement, domain: Domain, groups: DemoGroup[], start?: string | null): void {
  if (root.dataset.mounted) return
  root.dataset.mounted = 'true'
  const uid = `pgx${++counter}`
  const all = groups.flatMap((g) => g.demos)
  const first = all.find((d) => d.id === start) ?? all[0]
  const demos = new Map<string, Demo>()
  let current: Demo | null = null
  const host = h('div', { class: 'pgx-host' })

  const select = createSelect({
    id: `${uid}-demo`,
    label: 'Демо',
    options: groups.map((g) => ({ label: g.title, options: g.demos.map((d): [string, string] => [d.id, d.nav]) })),
    value: first.id,
    onChange: show,
  })

  function show(id: string): void {
    const def = all.find((d) => d.id === id)
    if (!def) return
    let d = demos.get(id)
    const fresh = !d
    if (!d) {
      d = createDemo(def, domain, uid)
      buildDemo(d)
      demos.set(id, d)
    }
    current = d
    host.replaceChildren(d.section)
    if (def.static) return
    if (fresh) d.update()
    else { renderCode(d, false); d.redraw() }
  }

  root.replaceChildren(h('div', { class: 'pgx-head' }, select.el), host)
  show(first.id)
  onCodeTab(() => { if (current && !current.def.static) renderCode(current, false) })
  document.fonts?.ready.then(() => { if (current && !current.def.static) current.redraw() })
}
