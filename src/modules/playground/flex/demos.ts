import { esc } from '../../../lib/dom'
import { gapStyle, num } from '../engine/values'
import type { DemoDef } from '../engine/types'
import { dirWord, endSide, startSide, type FlexGeometry } from './geometry'
import { AC, AC_TEXT, AI, AI_TEXT, AS, DIRS, JC, JC_TEXT, LONG, TXT, WRAPS, mainSize, selCtl } from './values'

/** Демо Flexbox: контейнер, элемент, готовые раскладки, справка. Порядок и группы задают список демо. */
export const flexDemos: DemoDef[] = [
{
  group: 'Контейнер',
  id: 'playground',
  nav: 'Песочница',
  title: 'Песочница',
  lead: 'Все свойства flex-контейнера на одной сцене. Кликни по элементу, чтобы задать ему <code>order</code>, <code>flex-grow</code>, <code>flex-shrink</code>, <code>flex-basis</code>, <code>align-self</code> и размеры. CSS и HTML под сценой собираются из текущих значений, свойства со значением по умолчанию в них не попадают.',
  view: { axes: true, free: true, lines: false },
  state: { display: 'flex', dir: '', wrap: '', jc: '', ai: '', ac: '', rowGap: 12, colGap: 12, pad: 0, count: 5, height: 'auto', sel: null, items: {} },
  controls: [
    { group: 'Контейнер', id: 'display', type: 'seg', label: 'display', options: ['flex', 'inline-flex'] },
    { group: 'Контейнер', id: 'dir', type: 'select', label: 'flex-direction', options: DIRS },
    { group: 'Контейнер', id: 'wrap', type: 'select', label: 'flex-wrap', options: WRAPS },
    { group: 'Выравнивание', id: 'jc', type: 'select', label: 'justify-content', options: JC },
    { group: 'Выравнивание', id: 'ai', type: 'select', label: 'align-items', options: AI },
    { group: 'Выравнивание', id: 'ac', type: 'select', label: 'align-content', options: AC },
    { group: 'Отступы', id: 'rowGap', type: 'range', label: 'row-gap', min: 0, max: 48, unit: 'px' },
    { group: 'Отступы', id: 'colGap', type: 'range', label: 'column-gap', min: 0, max: 48, unit: 'px' },
    { group: 'Отступы', id: 'pad', type: 'range', label: 'padding контейнера', min: 0, max: 40, unit: 'px' },
    { group: 'Сцена', id: 'count', type: 'range', label: 'Количество элементов', min: 1, max: 12 },
    { group: 'Сцена', id: 'height', type: 'seg', label: 'height контейнера', options: ['auto', '260px', '360px'] },
    { group: 'Выбранный элемент', id: 'selNote', type: 'note', text: (s) => (s.sel == null ? 'Кликни по элементу на сцене, чтобы его настроить.' : `Настраивается <code>.item-${s.sel + 1}</code>. Кликни другой элемент, чтобы переключиться.`) },
    selCtl('ord', { type: 'text', label: 'order', prop: 'order', chips: ['-1', '0', '1', '2'] }),
    selCtl('g', { type: 'text', label: 'flex-grow', prop: 'flex-grow', chips: ['0', '1', '2', '3'] }),
    selCtl('sh', { type: 'text', label: 'flex-shrink', prop: 'flex-shrink', chips: ['0', '1', '2'] }),
    selCtl('b', { type: 'text', label: 'flex-basis', prop: 'flex-basis', chips: ['auto', 'content', '0', '100px', '200px', '50%'] }),
    selCtl('as', { type: 'select', label: 'align-self', options: AS }),
    selCtl('w', { type: 'text', label: 'width', prop: 'width', chips: ['auto', '80px', '200px', '50%'] }),
    selCtl('h', { type: 'text', label: 'height', prop: 'height', chips: ['auto', '60px', '120px'] }),
    selCtl('minw', { type: 'text', label: 'min-width', prop: 'min-width', chips: ['0', '100px', 'max-content'] }),
    selCtl('mg', { type: 'text', label: 'margin', prop: 'margin', chips: ['8px', '0 16px', 'auto', '0 0 0 auto'] }),
    selCtl('pd', { type: 'text', label: 'padding', prop: 'padding', chips: ['0', '16px', '8px 24px'] }),
    selCtl('long', { type: 'toggle', label: 'Длинный текст внутри' }),
    { group: 'Выбранный элемент', id: 'reset', type: 'button', label: 'Сбросить элемент', when: (s) => s.sel != null, onClick: (s) => { delete s.items[s.sel]; } },
  ],
  onItemClick: (s, i) => { s.sel = s.sel === i ? null : i; },
  stages: (s) => [{
    container: {
      display: s.display,
      'flex-direction': s.dir,
      'flex-wrap': s.wrap,
      'justify-content': s.jc,
      'align-items': s.ai,
      'align-content': s.ac,
      ...gapStyle(s.rowGap, s.colGap),
      height: s.height === 'auto' ? '' : s.height,
      padding: s.pad ? `${s.pad}px` : '',
    },
    items: Array.from({ length: s.count }, (_, i) => {
      const o = s.items[i] || {}
      return {
        label: `.item-${i + 1}`,
        text: o.long ? LONG : TXT[i % 3],
        sel: `.item-${i + 1}`,
        selected: s.sel === i,
        style: { order: o.ord, 'flex-grow': o.g, 'flex-shrink': o.sh, 'flex-basis': o.b, 'align-self': o.as, width: o.w, height: o.h, 'min-width': o.minw, margin: o.mg, padding: o.pd },
      }
    }),
  }],
  notes: [
    'Пока элементы помещаются, каждый из них равен своему <code>max-content</code>. Добавь элементов или сузь область просмотра ручкой: <code>flex-shrink</code> начнёт сжимать их, пока они не дойдут до <code>min-content</code>.',
    '<code>align-content</code> работает, только когда включён <code>flex-wrap</code> и у контейнера есть свободное место по поперечной оси. Поставь <code>wrap</code> и высоту 360px, потом меняй значение.',
    'Заданная <code>width</code> у элемента работает как <code>flex-basis: auto</code>: это базовый размер, который flexbox может растянуть или сжать. Заданная <code>height</code> отключает растяжение по поперечной оси.',
    'У <code>inline-flex</code> контейнер ужимается до содержимого, как строчный элемент.',
  ],
},

{
  group: 'Контейнер',
  id: 'axes',
  nav: 'Главная и поперечная оси',
  title: 'Главная и поперечная оси',
  noSize: true,
  lead: 'Главная ось (<code>main axis</code>) идёт вдоль элементов, поперечная (<code>cross axis</code>) перпендикулярна ей. Направление зависит не только от <code>flex-direction</code>, но и от <code>writing-mode</code> и <code>direction</code>. Смени значения и смотри на стрелки на сцене.',
  view: { axes: true, free: false },
  state: { dir: 'row', wrap: 'nowrap', wm: 'horizontal-tb', rtl: 'ltr' },
  controls: [
    { group: 'Контейнер', id: 'dir', type: 'seg', label: 'flex-direction', options: ['row', 'row-reverse', 'column', 'column-reverse'] },
    { group: 'Контейнер', id: 'wrap', type: 'seg', label: 'flex-wrap', options: ['nowrap', 'wrap-reverse'] },
    { group: 'Направление письма', id: 'wm', type: 'seg', label: 'writing-mode', options: ['horizontal-tb', 'vertical-rl', 'vertical-lr'] },
    { group: 'Направление письма', id: 'rtl', type: 'seg', label: 'direction', options: ['ltr', 'rtl'] },
  ],
  stages: (s) => [{
    container: {
      display: 'flex',
      'flex-direction': s.dir === 'row' ? '' : s.dir,
      'flex-wrap': s.wrap === 'nowrap' ? '' : s.wrap,
      'writing-mode': s.wm === 'horizontal-tb' ? '' : s.wm,
      direction: s.rtl === 'ltr' ? '' : s.rtl,
      width: '100%',
      height: '200px',
      gap: '10px',
    },
    items: [1, 2, 3].map((n, i) => ({ label: String(n), tone: i, vstyle: { 'min-width': '64px', 'min-height': '44px' } })),
  }],
  extra: (_s, recs) => {
    const g = recs[0]?.flex as FlexGeometry | undefined
    if (!g) return []
    return [
      `Главная ось идёт <b>${dirWord(g.main)}</b>: <code>main start</code> — ${startSide(g.main)} контейнера, <code>main end</code> — ${endSide(g.main)}.`,
      `Поперечная ось идёт <b>${dirWord(g.cross)}</b>: <code>cross start</code> — ${startSide(g.cross)}, <code>cross end</code> — ${endSide(g.cross)}.`,
    ]
  },
  notes: [
    '<code>row</code> идёт вдоль строки текста (inline-оси), <code>column</code> — вдоль направления блоков (block-оси). В вертикальном письме они меняются местами.',
    '<code>flex-start</code> и <code>flex-end</code> считаются от <code>main start</code> и <code>main end</code>, а не от сторон экрана. Поэтому при <code>row-reverse</code> <code>flex-start</code> прижимает элементы вправо.',
    '<code>wrap-reverse</code> меняет местами <code>cross start</code> и <code>cross end</code>: новые строки добавляются в сторону, обратную обычной.',
  ],
},

{
  group: 'Контейнер',
  id: 'wrap',
  nav: 'Перенос строк',
  title: '<code>flex-wrap</code>',
  noSize: true,
  lead: 'Без переноса все элементы остаются в одной строке и сжимаются, пока не дойдут до <code>min-content</code>, а потом вылезают за край. С <code>wrap</code> элементы, которые не помещаются, уходят на новую строку. Пунктиром показаны строки flex, штриховкой — свободное место на главной оси в каждой строке.',
  view: { axes: false, free: true, lines: true },
  state: { wrap: 'wrap', count: 8, iw: 140, gap: 10, noShrink: false },
  controls: [
    { group: 'Контейнер', id: 'wrap', type: 'seg', label: 'flex-wrap', options: ['nowrap', 'wrap', 'wrap-reverse'] },
    { group: 'Контейнер', id: 'gap', type: 'range', label: 'gap', min: 0, max: 32, unit: 'px' },
    { group: 'Элементы', id: 'iw', type: 'range', label: 'width элемента', min: 60, max: 260, step: 10, unit: 'px' },
    { group: 'Элементы', id: 'noShrink', type: 'toggle', label: '<code>flex-shrink: 0</code> у всех элементов' },
    { group: 'Сцена', id: 'count', type: 'range', label: 'Количество элементов', min: 1, max: 12 },
  ],
  stages: (s) => [{
    container: { display: 'flex', 'flex-wrap': s.wrap === 'nowrap' ? '' : s.wrap, gap: `${s.gap}px` },
    itemsAll: { width: `${s.iw}px`, 'flex-shrink': s.noShrink ? '0' : '' },
    items: Array.from({ length: s.count }, (_, i) => ({ label: String(i + 1), tone: i % 6 })),
  }],
  extra: (_s, recs) => {
    const g = recs[0]?.flex as FlexGeometry | undefined
    if (!g) return []
    const out: string[] = [`Строк flex: <b>${g.lines.length}</b>.`]
    g.lines.forEach((ln, k) => {
      const f = Math.round(ln.freeTotal)
      out.push(`Строка ${k + 1}: ${ln.boxes.length} эл., ${f >= 0 ? `свободно ${f}px` : `не хватает ${-f}px, элементы сжаты или вылезли`}.`)
    })
    return out
  },
  notes: [
    'Для <code>nowrap</code> заданная <code>width</code> — лишь базовый размер: элементы сжимаются меньше неё. Включи <code>flex-shrink: 0</code> и увидишь переполнение.',
    'В каждой строке свободное место делится отдельно. Поэтому <code>justify-content</code> и <code>flex-grow</code> работают внутри строки, а не по всему контейнеру.',
    'С <code>wrap-reverse</code> строки идут в обратную сторону по поперечной оси, а элементы внутри строки остаются в прежнем порядке.',
  ],
},

{
  group: 'Контейнер',
  id: 'justify-content',
  nav: 'justify-content',
  title: '<code>justify-content</code>',
  noSize: true,
  lead: 'Распределяет элементы вдоль главной оси. Работает, только когда после раздачи <code>flex-grow</code> остаётся свободное место. Штриховка показывает это место. Если у элемента есть <code>flex-grow</code>, он забирает его себе, и <code>justify-content</code> уже нечего распределять.',
  view: { axes: true, free: true },
  state: { jc: 'space-between', dir: '', count: 3, iw: 100, gap: 0, height: 'auto', grow: false },
  controls: [
    { group: 'Контейнер', id: 'jc', type: 'select', label: 'justify-content', options: JC },
    { group: 'Контейнер', id: 'dir', type: 'select', label: 'flex-direction', options: DIRS },
    { group: 'Контейнер', id: 'gap', type: 'range', label: 'gap', min: 0, max: 40, unit: 'px' },
    { group: 'Контейнер', id: 'height', type: 'seg', label: 'height контейнера', options: ['auto', '240px'] },
    { group: 'Элементы', id: 'count', type: 'range', label: 'Количество элементов', min: 1, max: 6 },
    { group: 'Элементы', id: 'iw', type: 'range', label: 'width элемента', min: 60, max: 200, step: 10, unit: 'px' },
    { group: 'Элементы', id: 'grow', type: 'toggle', label: '<code>flex-grow: 1</code> у <code>.item-1</code>' },
  ],
  stages: (s) => [{
    container: { display: 'flex', 'flex-direction': s.dir, 'justify-content': s.jc, gap: s.gap ? `${s.gap}px` : '', height: s.height === 'auto' ? '' : s.height },
    itemsAll: { width: s.dir.startsWith('column') ? '' : `${s.iw}px` },
    items: Array.from({ length: s.count }, (_, i) => ({ label: `.item-${i + 1}`, sel: `.item-${i + 1}`, tone: i, style: i === 0 && s.grow ? { 'flex-grow': '1' } : {} })),
  }],
  extra: (s, recs) => {
    const g = recs[0]?.flex as FlexGeometry | undefined
    if (!g) return []
    const free = Math.round(g.lines[0].freeTotal)
    return [
      JC_TEXT[s.jc],
      free > 0 ? `Свободное место по главной оси: <b>${free}px</b>.` : 'Свободного места нет, поэтому <code>justify-content</code> ничего не меняет. Уменьши ширину элемента или убери <code>flex-grow</code>.',
    ]
  },
  notes: [
    'У <code>column</code> главная ось вертикальная, но свободное место появляется, только когда у контейнера задана высота.',
    '<code>gap</code> не заменяет свободное место: сначала от размера контейнера отнимаются промежутки, потом то, что осталось, делит <code>justify-content</code>.',
  ],
},

{
  group: 'Контейнер',
  id: 'align-items',
  nav: 'align-items и align-self',
  title: '<code>align-items</code> и <code>align-self</code>',
  noSize: true,
  lead: 'Выравнивают элементы внутри строки вдоль поперечной оси. <code>align-items</code> задаётся контейнеру для всех, <code>align-self</code> переопределяет значение для одного элемента. Вдоль поперечной оси элемент можно растянуть, но нельзя сжать: если он выше строки, он вылезет за контейнер.',
  view: { axes: true, free: false },
  state: { ai: 'center', dir: '', height: '200px', as2: '', iw: 120 },
  controls: [
    { group: 'Контейнер', id: 'ai', type: 'select', label: 'align-items', options: AI },
    { group: 'Контейнер', id: 'dir', type: 'select', label: 'flex-direction', options: ['', 'row', 'column'] },
    { group: 'Контейнер', id: 'height', type: 'seg', label: 'height контейнера', options: ['auto', '200px', '280px'] },
    { group: 'Элемент .item-2', id: 'as2', type: 'select', label: 'align-self', options: AS },
  ],
  stages: (s) => [{
    container: { display: 'flex', 'flex-direction': s.dir, 'align-items': s.ai, gap: '12px', height: s.height === 'auto' ? '' : s.height },
    items: [
      { label: '.item-1', sel: '.item-1', tone: 0, vstyle: { 'min-height': '40px', 'font-size': '13px', width: s.dir === 'column' ? '' : '120px' } },
      { label: '.item-2', sel: '.item-2', tone: 1, vstyle: { 'min-height': '88px', 'font-size': '20px', width: s.dir === 'column' ? '' : '120px' }, style: { 'align-self': s.as2 } },
      { label: '.item-3', sel: '.item-3', tone: 2, vstyle: { 'min-height': '60px', 'font-size': '16px', width: s.dir === 'column' ? '' : '120px' } },
    ],
  }],
  extra: (s) => [AI_TEXT[s.ai], s.as2 ? `У <code>.item-2</code> задан <code>align-self: ${s.as2}</code>, и он игнорирует <code>align-items</code> контейнера.` : 'Выбери <code>align-self</code> у <code>.item-2</code>, чтобы переопределить выравнивание одного элемента.'],
  notes: [
    '<code>stretch</code> работает только у элементов с <code>height: auto</code>. Здесь высота задана через <code>min-height</code>, поэтому элементы растягиваются. Поставь высоту элементу, и растяжение пропадёт.',
    'При <code>auto</code> высоты контейнера все значения выглядят одинаково: строка не выше самого высокого элемента, и выравнивать нечего. Задай высоту контейнера.',
  ],
},

{
  group: 'Контейнер',
  id: 'align-content',
  nav: 'align-content',
  title: '<code>align-content</code>',
  noSize: true,
  lead: 'Выравнивает строки flex внутри контейнера вдоль поперечной оси. Работает, только когда включён <code>flex-wrap</code> и у контейнера есть свободное место по поперечной оси, обычно это заданная <code>height</code>. Пунктиром показаны строки.',
  view: { axes: false, lines: true, free: false },
  state: { ac: 'space-between', wrap: 'wrap', height: '300px', count: 8, iw: 120, gap: 8 },
  controls: [
    { group: 'Контейнер', id: 'ac', type: 'select', label: 'align-content', options: AC },
    { group: 'Контейнер', id: 'wrap', type: 'seg', label: 'flex-wrap', options: ['nowrap', 'wrap', 'wrap-reverse'] },
    { group: 'Контейнер', id: 'height', type: 'seg', label: 'height контейнера', options: ['auto', '300px', '420px'] },
    { group: 'Контейнер', id: 'gap', type: 'range', label: 'gap', min: 0, max: 24, unit: 'px' },
    { group: 'Элементы', id: 'count', type: 'range', label: 'Количество элементов', min: 2, max: 12 },
    { group: 'Элементы', id: 'iw', type: 'range', label: 'width элемента', min: 80, max: 260, step: 10, unit: 'px' },
  ],
  stages: (s) => [{
    container: { display: 'flex', 'flex-wrap': s.wrap === 'nowrap' ? '' : s.wrap, 'align-content': s.ac, gap: `${s.gap}px`, height: s.height === 'auto' ? '' : s.height },
    itemsAll: { width: `${s.iw}px` },
    items: Array.from({ length: s.count }, (_, i) => ({ label: String(i + 1), tone: i % 6, vstyle: { 'min-height': '40px' } })),
  }],
  extra: (s, recs) => {
    const g = recs[0]?.flex as FlexGeometry | undefined
    if (!g) return []
    const out = [AC_TEXT[s.ac], `Строк flex: <b>${g.lines.length}</b>.`]
    if (s.wrap === 'nowrap') out.push('При <code>nowrap</code> строка одна, и <code>align-content</code> ничего не делает. Для одной строки есть <code>align-items</code>.')
    else if (s.height === 'auto') out.push('Высота контейнера <code>auto</code>: он обнимает строки без запаса, делить нечего.')
    else out.push(`Свободное место по поперечной оси: <b>${Math.round(g.crossFree)}px</b>.`)
    return out
  },
  notes: [
    'Разница с <code>align-items</code>: тот двигает элементы внутри своей строки, а <code>align-content</code> двигает сами строки.',
    'Значение по умолчанию <code>normal</code> ведёт себя как <code>stretch</code>: свободное место делится между строками, и они растягиваются.',
  ],
},


{
  group: 'Элемент',
  id: 'flex-grow',
  nav: 'flex-grow',
  title: '<code>flex-grow</code>',
  noSize: true,
  lead: 'Свободное место, которое осталось после базовых размеров, делится между элементами пропорционально их <code>flex-grow</code>. Контейнер шириной 700px, базовая ширина <code>.section</code> 100px, у <code>.aside</code> 300px. Под сценой посчитано, сколько каждый получил.',
  view: { axes: false, free: true },
  state: { g1: 2, g2: 1, w1: 100, w2: 300, W: 700, third: false },
  controls: [
    { group: 'Элемент .section', id: 'g1', type: 'range', label: 'flex-grow', min: 0, max: 5 },
    { group: 'Элемент .section', id: 'w1', type: 'range', label: 'width', min: 40, max: 400, step: 10, unit: 'px' },
    { group: 'Элемент .aside', id: 'g2', type: 'range', label: 'flex-grow', min: 0, max: 5 },
    { group: 'Элемент .aside', id: 'w2', type: 'range', label: 'width', min: 40, max: 400, step: 10, unit: 'px' },
    { group: 'Сцена', id: 'W', type: 'range', label: 'width контейнера', min: 360, max: 900, step: 10, unit: 'px' },
    { group: 'Сцена', id: 'third', type: 'toggle', label: 'Добавить <code>.footer</code> без роста, <code>width: 100px</code>' },
  ],
  stages: (s) => [{
    container: { display: 'flex', 'flex-flow': 'row nowrap', width: `${s.W}px` },
    items: [
      { label: '.section', sel: '.section', tone: 0, style: { width: `${s.w1}px`, 'flex-grow': num(s.g1) } },
      { label: '.aside', sel: '.aside', tone: 1, style: { width: `${s.w2}px`, 'flex-grow': num(s.g2) } },
      ...(s.third ? [{ label: '.footer', sel: '.footer', tone: 2, style: { width: '100px' } }] : []),
    ],
  }],
  extra: (s, recs) => {
    const r = recs[0]
    if (!r || !r.flex) return []
    const items = [['.section', s.w1, s.g1], ['.aside', s.w2, s.g2], ...(s.third ? [['.footer', 100, 0]] : [])]
    const free = s.W - items.reduce((t, i) => t + i[1], 0)
    const sumG = items.reduce((t, i) => t + i[2], 0)
    const out = [`Свободное место: ${s.W} − ${items.map((i) => i[1]).join(' − ')} = <b>${free}px</b>.`]
    if (free <= 0) out.push('Места не хватает, раздавать нечего: вместо <code>flex-grow</code> работает <code>flex-shrink</code>.')
    else if (!sumG) out.push('У всех <code>flex-grow: 0</code>, поэтому свободное место остаётся пустым.')
    else {
      items.forEach((i, k) => {
        const share = (free * i[2]) / sumG
        out.push(`<code>${i[0]}</code>: ${i[1]} + ${free} × ${i[2]} / ${sumG} = ${i[1]} + ${Math.round(share)} = <b>${Math.round(i[1] + share)}px</b>. На сцене ${Math.round(mainSize(r, k))}px.`)
      })
    }
    return out
  },
  notes: [
    'Делится остаток после базовых размеров, а не вся ширина контейнера. Поэтому <code>flex-grow: 2</code> не значит «в два раза шире»: у <code>.section</code> итог 300px, у <code>.aside</code> 400px.',
    'За один раз работает либо <code>flex-grow</code>, либо <code>flex-shrink</code>. Если элементы вместе уже контейнера, растить нечего и работает сжатие.',
    'Если расчётный размер вышел меньше <code>min-content</code>, элемент остановится на <code>min-content</code>, и числа на сцене разойдутся с расчётом.',
  ],
},

{
  group: 'Элемент',
  id: 'flex-shrink',
  nav: 'flex-shrink',
  title: '<code>flex-shrink</code>',
  noSize: true,
  lead: 'Когда элементы вместе шире контейнера, нехватка места делится между ними пропорционально <code>flex-shrink</code>, умноженному на базовый размер. Элемент с <code>flex-shrink: 0</code> не сжимается. Контейнер уже суммы базовых размеров, поэтому сжатие работает.',
  view: { axes: false, free: false },
  state: { W: 500, b1: 300, b2: 200, b3: 200, s1: 1, s2: 1, s3: 1 },
  controls: [
    { group: 'Сцена', id: 'W', type: 'range', label: 'width контейнера', min: 300, max: 900, step: 10, unit: 'px' },
    { group: 'Элемент .item-1', id: 'b1', type: 'range', label: 'flex-basis', min: 80, max: 400, step: 10, unit: 'px' },
    { group: 'Элемент .item-1', id: 's1', type: 'range', label: 'flex-shrink', min: 0, max: 4 },
    { group: 'Элемент .item-2', id: 'b2', type: 'range', label: 'flex-basis', min: 80, max: 400, step: 10, unit: 'px' },
    { group: 'Элемент .item-2', id: 's2', type: 'range', label: 'flex-shrink', min: 0, max: 4 },
    { group: 'Элемент .item-3', id: 'b3', type: 'range', label: 'flex-basis', min: 80, max: 400, step: 10, unit: 'px' },
    { group: 'Элемент .item-3', id: 's3', type: 'range', label: 'flex-shrink', min: 0, max: 4 },
  ],
  stages: (s) => [{
    container: { display: 'flex', width: `${s.W}px` },
    items: [1, 2, 3].map((n, i) => ({
      label: `.item-${n}`, sel: `.item-${n}`, tone: i,
      style: { 'flex-basis': `${s['b' + n]}px`, 'flex-shrink': s['s' + n] === 1 ? '' : String(s['s' + n]) },
    })),
  }],
  extra: (s, recs) => {
    const r = recs[0]
    if (!r || !r.flex) return []
    const b = [s.b1, s.b2, s.b3]
    const sh = [s.s1, s.s2, s.s3]
    const over = b.reduce((t, x) => t + x, 0) - s.W
    const out = [`Нехватка места: ${b.join(' + ')} − ${s.W} = <b>${over}px</b>.`]
    if (over <= 0) { out.push('Все элементы помещаются, сжимать нечего: работает <code>flex-grow</code>, а он здесь равен 0.'); return out; }
    const w = b.reduce((t, x, i) => t + x * sh[i], 0)
    if (!w) { out.push('У всех <code>flex-shrink: 0</code>, элементы не сжимаются и вылезают за контейнер.'); return out; }
    b.forEach((x, i) => {
      const cut = (over * x * sh[i]) / w
      out.push(`<code>.item-${i + 1}</code>: ${x} − ${over} × (${sh[i]} × ${x}) / ${w} = ${x} − ${Math.round(cut)} = <b>${Math.round(x - cut)}px</b>. На сцене ${Math.round(mainSize(r, i))}px.`)
    })
    return out
  },
  notes: [
    'Сжатие взвешено базовым размером: у большого элемента больше «веса», и он теряет больше пикселей, чем маленький с тем же <code>flex-shrink</code>.',
    'Сжать элемент меньше <code>min-content</code> нельзя. Если длинное слово не даёт сжаться, поставь <code>min-width: 0</code>.',
  ],
},

{
  group: 'Элемент',
  id: 'flex-basis',
  nav: 'flex-basis',
  title: '<code>flex-basis</code>',
  noSize: true,
  lead: 'Базовый размер по главной оси, с которого начинается раздача свободного места. С <code>flex-basis: 0</code> всё место считается свободным и делится по <code>flex-grow</code>, а padding и border каждого элемента остаются сверху. С <code>auto</code> сначала каждый элемент занимает свой размер, а делится только остаток. У <code>.item-2</code> текст длиннее, поэтому разница видна.',
  view: { axes: false, free: false },
  state: { g1: 1, g2: 1, g3: 2 },
  controls: [
    { group: 'flex-grow', id: 'g1', type: 'range', label: '.item-1', min: 0, max: 4 },
    { group: 'flex-grow', id: 'g2', type: 'range', label: '.item-2', min: 0, max: 4 },
    { group: 'flex-grow', id: 'g3', type: 'range', label: '.item-3', min: 0, max: 4 },
  ],
  stages: (s) => ['0', 'auto'].map((basis) => ({
    title: `.basis-${basis}`,
    sel: `.basis-${basis}`,
    container: { display: 'flex', gap: '6px' },
    itemsAll: { 'flex-basis': basis },
    items: [['short', s.g1], ['loooooooong', s.g2], ['short', s.g3]].map(([t, g], i) => ({ label: `.item-${i + 1}`, text: t, sel: `.item-${i + 1}`, tone: i, style: { 'flex-grow': num(g) } })),
  })),
  extra: (_s, recs) => {
    const out: string[] = []
    recs.forEach((r, k) => {
      if (!r.flex) return
      out.push(`<code>flex-basis: ${k ? 'auto' : '0'}</code>: ${[0, 1, 2].map((i) => `${Math.round(mainSize(r, i))}px`).join(' / ')}.`)
    })
    return out
  },
  notes: [
    '<code>flex-basis: auto</code> берёт базовый размер из <code>width</code>, а если её нет, из содержимого (<code>max-content</code>).',
    '<code>flex-basis: 100%</code> равен ширине контейнера. <code>flex-basis: 0</code> — нулевой базовый размер, но элемент всё равно не станет меньше <code>min-content</code>.',
    'Поэтому <code>flex: 1</code> (то есть <code>1 1 0%</code>) делит всё место по долям, а <code>flex: auto</code> (<code>1 1 auto</code>) делит только остаток.',
  ],
},

{
  group: 'Элемент',
  id: 'flex-shorthand',
  nav: 'Шорткат flex',
  title: 'Шорткат <code>flex</code>',
  noSize: true,
  lead: 'Одно свойство вместо трёх: <code>flex-grow</code>, <code>flex-shrink</code> и <code>flex-basis</code>. Значение применяется к среднему элементу <code>.target</code>, соседи оставлены по умолчанию. Под сценой видно, на какие три значения браузер разложил запись.',
  view: { axes: false, free: false },
  state: { value: '1' },
  controls: [
    {
      group: 'Элемент .target', id: 'value', type: 'text', label: 'flex', prop: 'flex',
      chips: ['1', '2', 'none', 'auto', '0 auto', '1 1 0%', '2 2 300px', 'calc(1 / 2 * 100%)', '0 0 120px'],
    },
  ],
  stages: (s) => [{
    container: { display: 'flex', gap: '10px' },
    items: [
      { label: '.item-1', sel: '.item-1', tone: 0, text: 'Короткий' },
      { label: '.target', sel: '.target', tone: 3, text: 'Средний по длине', style: { flex: s.value } },
      { label: '.item-3', sel: '.item-3', tone: 2, text: 'Ещё один элемент' },
    ],
  }],
  extra: (s, recs) => {
    const t = document.createElement('div').style
    t.setProperty('flex', s.value)
    if (!t.getPropertyValue('flex-grow')) return ['Браузер не смог разобрать значение, поэтому шорткат не применился.']
    const r = recs[0]
    const out = [
      `Браузер разложил <code>flex: ${esc(s.value)}</code> так: <code>flex-grow: ${t.getPropertyValue('flex-grow')}</code>, <code>flex-shrink: ${t.getPropertyValue('flex-shrink')}</code>, <code>flex-basis: ${t.getPropertyValue('flex-basis')}</code>.`,
    ]
    if (r && r.flex) out.push(`Ширина <code>.target</code> на сцене: <b>${Math.round(mainSize(r, 1))}px</b>.`)
    return out
  },
  notes: [
    '<code>flex: 1</code> — это <code>1 1 0%</code>. <code>flex: 2</code> — <code>2 1 0%</code>. Одно число без единицы всегда означает <code>flex-grow</code>, а базовый размер становится нулевым.',
    '<code>flex: none</code> — <code>0 0 auto</code>, элемент не растёт и не сжимается. <code>flex: auto</code> — <code>1 1 auto</code>. <code>flex: 0 auto</code> — <code>0 1 auto</code>.',
    'Значение с единицей, например <code>calc(1 / 2 * 100%)</code>, считается <code>flex-basis</code>, а не <code>flex-grow</code>: получается <code>1 1 50%</code>. В Tailwind полная запись выглядит как <code>flex-[2_2_300px]</code>.',
  ],
},

{
  group: 'Элемент',
  id: 'order',
  nav: 'order',
  title: '<code>order</code>',
  noSize: true,
  lead: 'Меняет порядок, в котором элементы стоят на экране: сначала идут элементы с меньшим <code>order</code>, при равных — в порядке разметки. Число на элементе — его место в разметке, поэтому видно, как визуальный порядок расходится с ней.',
  view: { axes: false, free: false },
  state: { o1: 2, o2: 0, o3: 0, o4: -1, o5: 1 },
  controls: [1, 2, 3, 4, 5].map((n) => ({ group: 'order', id: `o${n}`, type: 'range', label: `.item-${n}`, min: -3, max: 3 })),
  stages: (s) => [{
    container: { display: 'flex', gap: '10px' },
    items: [1, 2, 3, 4, 5].map((n, i) => ({ label: String(n), sel: `.item-${n}`, tone: i, vstyle: { 'min-height': '56px', 'min-width': '56px' }, style: { order: num(s[`o${n}`]) } })),
  }],
  extra: (s) => {
    const seq = [1, 2, 3, 4, 5].sort((a, b) => s[`o${a}`] - s[`o${b}`] || a - b)
    return [`Порядок на экране: <b>${seq.join(', ')}</b>. Порядок в разметке: 1, 2, 3, 4, 5.`]
  },
  notes: [
    '<code>order</code> меняет только то, что видно. Клавиатура и скринридер идут по порядку разметки, поэтому для содержательных списков лучше менять сами элементы в HTML.',
    'Значение по умолчанию 0, поэтому отрицательное число отправляет элемент в начало, а положительное — в конец.',
  ],
},


{
  group: 'Готовые раскладки',
  id: 'equal-columns',
  nav: 'Равные колонки',
  title: 'Равные колонки при разных padding',
  noSize: true,
  lead: 'Три колонки с <code>flex: 1</code> должны быть равными, но когда у одной из них больше padding, ширины расходятся. Почему так и два способа исправить: обернуть содержимое во вложенный элемент или взять Grid. Под сценой измерены реальные ширины.',
  view: { axes: false, free: false },
  state: { method: 'flex', pad: 30, bs: 'content-box' },
  controls: [
    { group: 'Способ', id: 'method', type: 'seg', label: 'Как сделана раскладка', options: [['flex', 'flex: 1 + padding'], ['wrap', 'обёртка .card'], ['grid', 'Grid']] },
    { group: 'Способ', id: 'pad', type: 'range', label: 'padding средней колонки', min: 5, max: 60, unit: 'px' },
    { group: 'Способ', id: 'bs', type: 'seg', label: 'box-sizing элементов', options: ['content-box', 'border-box'], when: (s) => s.method !== 'grid' },
  ],
  stages: (s) => {
    const sel = ['.item-1', '.item-2', '.item-3']
    if (s.method === 'grid') {
      return [{
        container: { display: 'grid', 'grid-auto-flow': 'column', 'grid-auto-columns': '1fr', gap: '8px' },
        itemsAll: { padding: '5px' },
        items: sel.map((c, i) => ({ label: '', text: 'Item', sel: c, tone: i, style: i === 1 ? { padding: `${s.pad}px` } : {} })),
      }]
    }
    const base = { flex: '1', padding: '5px', 'box-sizing': s.bs }
    if (s.method === 'wrap') {
      return [{
        container: { display: 'flex', gap: '8px' },
        itemsAll: base,
        items: sel.map((c, i) => (i === 1
          ? { label: '', text: '', sel: c, tone: i, inner: { sel: '.card', text: 'Item', style: { padding: `${s.pad}px` } } }
          : { label: '', text: 'Item', sel: c, tone: i })),
      }]
    }
    return [{
      container: { display: 'flex', gap: '8px' },
      itemsAll: base,
      items: sel.map((c, i) => ({ label: '', text: 'Item', sel: c, tone: i, style: i === 1 ? { padding: `${s.pad}px` } : {} })),
    }]
  },
  extra: (_s, recs) => {
    const r = recs[0]
    if (!r) return []
    const w = [0, 1, 2].map((i) => Math.round(r.itemEls[i].getBoundingClientRect().width * 10) / 10)
    const equal = Math.max(...w) - Math.min(...w) < 1
    return [
      `Ширины колонок: <b>${w.join(' / ')}px</b>. ${equal ? 'Колонки равны.' : 'Колонки не равны.'}`,
    ]
  },
  notes: [
    'Почему расходятся: у <code>flex: 1</code> базовый размер 0, но padding и border нельзя сжать, поэтому каждая колонка получает свой padding плюс одинаковую долю остатка.',
    'Смена <code>box-sizing</code> здесь не помогает: даже при <code>border-box</code> нулевой базовый размер не может стать меньше суммы padding и border. Переключи и сравни числа.',
    'Обёртка решает задачу: у flex-элементов padding одинаковый, а большой padding перенесён на вложенный <code>.card</code>, который во flex-раскладке не участвует.',
    'Grid решает задачу иначе: колонки <code>1fr</code> делят ширину, а padding остаётся внутри ячейки.',
  ],
},


{
  group: 'Справка',
  id: 'rules',
  nav: 'Ключевые правила',
  title: 'Ключевые правила',
  static: { kind: 'list', items: [
    'Высота flex-контейнера бывает intrinsic (по содержимому) и extrinsic (задана снаружи). <code>align-content</code> действует, только когда по поперечной оси есть свободное место, обычно это явная <code>height</code>.',
    'Размер flex-элемента равен <code>max-content</code>, пока он помещается в контейнер. Если не помещается, <code>flex-shrink</code> сжимает его, но не меньше <code>min-content</code>.',
    'По главной оси элемент можно растягивать и сжимать: <code>flex-grow</code> и <code>flex-shrink</code>. По поперечной оси его можно только растягивать (<code>align-items</code>, <code>align-content</code>). Если элемент выше строки по поперечной оси, он вылезет.',
    'За один раз контейнер использует либо <code>flex-shrink</code>, либо <code>flex-grow</code>. Элементы не помещаются — сжимает <code>flex-shrink</code>. Места с запасом — растит <code>flex-grow</code>.',
    '<code>flex: 1</code> не гарантирует равную ширину, если у элементов разный padding: нулевой базовый размер не может быть меньше padding и border.',
    'Направление главной и поперечной осей зависит не только от <code>flex-direction</code>, но и от <code>writing-mode</code> и <code>direction</code>.',
    'У flex-элементов работает <code>box-sizing</code>, как у любого блока: он решает, относится ли <code>flex-basis</code> к content box или к border box. Но padding и border он не убирает, итоговый размер не станет меньше их суммы.',
    'Длинное слово или картинка не дают элементу сжаться, потому что <code>min-width: auto</code> у flex-элемента равен <code>min-content</code>. Лечится <code>min-width: 0</code>.',
  ] },
},

{
  group: 'Справка',
  id: 'flex-vs-grid',
  nav: 'Flexbox или Grid',
  title: 'Flexbox или Grid',
  static: { kind: 'dl', items: [
    ['Идея Flexbox', 'Flexbox про гибкость: размеры элементов не задаются жёстко, место распределяется само, и ничего не вылезает. Это не про пиксель-перфект. Когда Flexbox кажется сложным, его обычно пытаются использовать как Grid и отобрать у него контроль над размерами.'],
    ['Когда Flexbox', 'Когда размеры элементов не важны. Элементы сами решают, как поместиться в контейнер так, чтобы ничего не вылезло. Ты задаёшь пожелания по размерам, но последнее слово остаётся за Flexbox.'],
    ['Когда Grid', 'Когда размеры элементов важны. Ты описываешь статичную конфигурацию и не думаешь о возможном переполнении. Гибкость у Grid тоже есть, но она далеко не такая мощная, как у Flexbox.'],
    ['Отличие по осям', 'Flexbox раскладывает элементы вдоль одной оси и переносит их на новые строки. Grid задаёт сразу строки и колонки, и элемент можно поставить в любую ячейку.'],
  ] },
},

{
  group: 'Справка',
  id: 'terms',
  nav: 'Термины',
  title: 'Термины',
  static: { kind: 'dl', items: [
      ['Flex-контейнер', 'Элемент с <code>display: flex</code> или <code>inline-flex</code>. Его прямые дети становятся flex-элементами.'],
      ['Flex-элемент', 'Прямой ребёнок flex-контейнера. Внуки в раскладке не участвуют.'],
      ['Main axis', 'Главная ось. Вдоль неё идут элементы, и по ней их можно растягивать и сжимать. Направление задают <code>flex-direction</code>, <code>writing-mode</code> и <code>direction</code>. Вдоль неё работает <code>justify-content</code>.'],
      ['Cross axis', 'Поперечная ось, перпендикулярна главной. Вдоль неё элемент можно растянуть, но нельзя сжать. Вдоль неё работают <code>align-items</code>, <code>align-self</code> и <code>align-content</code>.'],
      ['Main size, cross size', 'Размеры контейнера или элемента вдоль главной и вдоль поперечной оси. У <code>row</code> main size — ширина, у <code>column</code> — высота.'],
      ['Main start, main end', 'Края главной оси: откуда она начинается и где заканчивается. От них считают <code>flex-start</code> и <code>flex-end</code>. Так же устроены <code>cross start</code> и <code>cross end</code>.'],
      ['Flex line', 'Строка flex: набор элементов вдоль одной главной оси. Без переноса строка одна, с <code>flex-wrap: wrap</code> их может быть много.'],
      ['Flex-basis', 'Базовый размер элемента по главной оси до раздачи свободного места.'],
      ['Free space', 'Свободное место: размер контейнера минус сумма базовых размеров и промежутков. Положительное делит <code>flex-grow</code>, нехватку делит <code>flex-shrink</code>.'],
      ['Intrinsic и extrinsic size', 'Intrinsic — размер по содержимому. Extrinsic — размер, заданный снаружи, например <code>height: 300px</code>.'],
      ['min-content, max-content', '<code>min-content</code> — самый узкий вариант: текст переносится по каждому пробелу. <code>max-content</code> — самый широкий: весь текст в одну строку.'],
    ] },
}
]
