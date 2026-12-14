import { h } from '../../../lib/dom'
import { createButton, createRange, createSegmented, createSelect, createTextField, createToggle } from '../../../ui'
import { supports } from './css'
import type { ControlDef, ControlRt, Demo, State } from './types'

const DEFAULT_ERROR = 'Браузер не принял это значение, поэтому свойство не применится.'

/** Панель контролов: поля по описанию, сгруппированные по `group`. */
export function buildControls(d: Demo): HTMLElement {
  const groups = new Map<string, ControlRt[]>()
  for (const def of d.controlDefs) {
    const name = def.group ?? ''
    if (!groups.has(name)) groups.set(name, [])
    const list = groups.get(name) as ControlRt[]
    const rt = makeControl(d, def)
    list.push(rt)
    d.controls.push(rt)
  }
  const wrap = h('div', { class: 'pgx-controls' })
  for (const [name, list] of groups) {
    const g = h('div', { class: 'pgx-group' }, name ? h('h4', { class: 'pgx-group__title', text: name }) : null)
    for (const c of list) g.append(c.el)
    wrap.append(g)
    // группа, у которой скрыты все поля, скрывается целиком
    if (list.every((c) => c.def.when)) d.groupEls.push({ el: g, list })
  }
  return wrap
}

function makeControl(d: Demo, def: ControlDef): ControlRt {
  const get = def.get ?? ((s: State) => s[def.id])
  const set = def.set ?? ((s: State, v: unknown) => { s[def.id] = v })
  const id = `${d.uid}-${d.id}-${def.id}`
  const change = (v: unknown) => { set(d.state, v); d.update() }
  const label = def.label ?? ''
  const rt = (el: HTMLElement, refresh: (s: State) => void): ControlRt => ({ def, el, get, set, refresh })

  switch (def.type) {
    case 'note': {
      const el = h('p', { class: 'pgx-note' })
      return rt(el, (s) => { el.innerHTML = def.text ? def.text(s) : '' })
    }
    case 'button': {
      const el = createButton({ label, onClick: () => { def.onClick?.(d.state); d.update() } })
      return rt(el, () => {})
    }
    case 'toggle': {
      const f = createToggle({ id, labelHtml: label, onChange: change })
      return rt(f.el, (s) => f.set(Boolean(get(s))))
    }
    case 'select': {
      const f = createSelect({ id, label, options: def.options ?? [], onChange: change })
      return rt(f.el, (s) => f.set(String(get(s) ?? '')))
    }
    case 'seg': {
      const f = createSegmented({ label, options: def.options ?? [], onChange: change })
      const el = h('div', { class: 'pgx-field' }, h('span', { class: 'pgx-field__label', text: label }), f.el)
      return rt(el, (s) => f.set(String(get(s))))
    }
    case 'range': {
      const f = createRange({ id, label, min: def.min ?? 0, max: def.max ?? 100, step: def.step, unit: def.unit, onChange: change })
      return rt(f.el, (s) => f.set(Number(get(s))))
    }
    default: {
      const f = createTextField({
        id,
        label,
        multiline: def.type === 'textarea',
        rows: def.rows,
        chips: def.chips,
        onInput: change,
        onChip: (chip) => {
          set(d.state, chip.value)
          const also = (def.chips ?? []).find((c) => typeof c !== 'string' && c.value === chip.value)
          if (also && typeof also !== 'string' && also.also) Object.assign(d.state, also.also)
          d.update()
        },
      })
      return rt(f.el, (s) => {
        const v = get(s) as string
        f.set(v ?? '')
        const ok = def.validate ? def.validate(v, s) : (def.prop ? supports(def.prop, v) : true)
        f.setError(ok ? null : def.invalidText ?? DEFAULT_ERROR)
      })
    }
  }
}

/** Приводит контролы к состоянию: значения, видимость по `when`, ошибки полей. */
export function refreshControls(d: Demo): void {
  const s = d.state
  for (const c of d.controls) {
    if (c.def.when) c.el.hidden = !c.def.when(s)
    c.refresh(s)
  }
  for (const g of d.groupEls) g.el.hidden = g.list.every((c) => c.el.hidden)
}
