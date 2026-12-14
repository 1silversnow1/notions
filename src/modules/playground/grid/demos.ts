import { gapPx } from '../engine/box'
import { isSet, supports } from '../engine/css'
import { gapStyle } from '../engine/values'
import type { DemoDef, ItemSpec, Style } from '../engine/types'
import { parseAreas } from './geometry'
import { ALIGN, AREAS_CLASSIC, CONTENT, LONG, ROW_CHIPS, TRACK_CHIPS } from './values'

/** Демо Grid: контейнер, элемент, готовые раскладки, справка. Порядок и группы задают список демо. */
export const gridDemos: DemoDef[] = [
{
  group: 'Контейнер',
  id: 'playground',
  nav: 'Песочница',
  title: 'Песочница',
  lead: 'Все свойства grid-контейнера на одной сетке. Кликни по элементу на сцене, чтобы задать ему <code>grid-column</code>, <code>grid-row</code> и выравнивание. CSS вверху панели собирается из текущих значений, свойства со значением по умолчанию в него не попадают.',
  state: { display: 'grid', cols: '200px 1fr 100px', rows: '80px auto 60px', rowGap: 20, colGap: 20, autoRows: '', autoCols: '', flow: '', ji: '', ai: '', jc: '', ac: '', count: 7, height: 'auto', pad: 0, sel: null, items: {} },
  controls: [
    { group: 'Сетка', id: 'display', type: 'seg', label: 'display', options: ['grid', 'inline-grid'] },
    { group: 'Сетка', id: 'cols', type: 'text', label: 'grid-template-columns', prop: 'grid-template-columns', chips: TRACK_CHIPS },
    { group: 'Сетка', id: 'rows', type: 'text', label: 'grid-template-rows', prop: 'grid-template-rows', chips: ROW_CHIPS },
    { group: 'Отступы', id: 'rowGap', type: 'range', label: 'row-gap', min: 0, max: 48, unit: 'px' },
    { group: 'Отступы', id: 'colGap', type: 'range', label: 'column-gap', min: 0, max: 48, unit: 'px' },
    { group: 'Отступы', id: 'pad', type: 'range', label: 'padding контейнера', min: 0, max: 40, unit: 'px' },
    { group: 'Неявная сетка', id: 'autoRows', type: 'text', label: 'grid-auto-rows', prop: 'grid-auto-rows', chips: ['100px', 'minmax(100px, auto)', '1fr'] },
    { group: 'Неявная сетка', id: 'autoCols', type: 'text', label: 'grid-auto-columns', prop: 'grid-auto-columns', chips: ['1fr', '120px'] },
    { group: 'Неявная сетка', id: 'flow', type: 'select', label: 'grid-auto-flow', options: ['', 'row', 'column', 'row dense', 'column dense'] },
    { group: 'Выравнивание в ячейках', id: 'ji', type: 'select', label: 'justify-items', options: ALIGN },
    { group: 'Выравнивание в ячейках', id: 'ai', type: 'select', label: 'align-items', options: ALIGN },
    { group: 'Выравнивание всей сетки', id: 'jc', type: 'select', label: 'justify-content', options: CONTENT },
    { group: 'Выравнивание всей сетки', id: 'ac', type: 'select', label: 'align-content', options: CONTENT },
    { group: 'Сцена', id: 'count', type: 'range', label: 'Количество элементов', min: 1, max: 16 },
    { group: 'Сцена', id: 'height', type: 'seg', label: 'height контейнера', options: ['auto', '320px', '440px'] },
    { group: 'Выбранный элемент', id: 'selNote', type: 'note', text: (s) => (s.sel == null ? 'Кликни по элементу на сцене, чтобы его настроить.' : `Настраивается <code>.item-${s.sel + 1}</code>. Кликни другой элемент, чтобы переключиться.`) },
    { group: 'Выбранный элемент', id: 'gc', type: 'text', label: 'grid-column', prop: 'grid-column', when: (s) => s.sel != null, chips: ['span 2', '1 / 3', '2 / span 2', '1 / -1', '-2 / -1', '5'], get: (s) => (s.items[s.sel] || {}).gc ?? '', set: (s, v) => { (s.items[s.sel] ||= {}).gc = v; } },
    { group: 'Выбранный элемент', id: 'gr', type: 'text', label: 'grid-row', prop: 'grid-row', when: (s) => s.sel != null, chips: ['span 2', '1 / 3', '2 / 4', '1 / -1'], get: (s) => (s.items[s.sel] || {}).gr ?? '', set: (s, v) => { (s.items[s.sel] ||= {}).gr = v; } },
    { group: 'Выбранный элемент', id: 'w', type: 'text', label: 'width', prop: 'width', when: (s) => s.sel != null, chips: ['auto', '80px', '200px', '50%', 'max-content'], get: (s) => (s.items[s.sel] || {}).w ?? '', set: (s, v) => { (s.items[s.sel] ||= {}).w = v; } },
    { group: 'Выбранный элемент', id: 'h', type: 'text', label: 'height', prop: 'height', when: (s) => s.sel != null, chips: ['auto', '60px', '120px', '100%'], get: (s) => (s.items[s.sel] || {}).h ?? '', set: (s, v) => { (s.items[s.sel] ||= {}).h = v; } },
    { group: 'Выбранный элемент', id: 'minw', type: 'text', label: 'min-width', prop: 'min-width', when: (s) => s.sel != null, chips: ['0', '100px', 'max-content'], get: (s) => (s.items[s.sel] || {}).minw ?? '', set: (s, v) => { (s.items[s.sel] ||= {}).minw = v; } },
    { group: 'Выбранный элемент', id: 'maxw', type: 'text', label: 'max-width', prop: 'max-width', when: (s) => s.sel != null, chips: ['none', '100px', '50%'], get: (s) => (s.items[s.sel] || {}).maxw ?? '', set: (s, v) => { (s.items[s.sel] ||= {}).maxw = v; } },
    { group: 'Выбранный элемент', id: 'js', type: 'select', label: 'justify-self', options: ALIGN, when: (s) => s.sel != null, get: (s) => (s.items[s.sel] || {}).js ?? '', set: (s, v) => { (s.items[s.sel] ||= {}).js = v; } },
    { group: 'Выбранный элемент', id: 'as', type: 'select', label: 'align-self', options: ALIGN, when: (s) => s.sel != null, get: (s) => (s.items[s.sel] || {}).as ?? '', set: (s, v) => { (s.items[s.sel] ||= {}).as = v; } },
    { group: 'Выбранный элемент', id: 'mg', type: 'text', label: 'margin', prop: 'margin', when: (s) => s.sel != null, chips: ['8px', '0 16px', '12px 24px', '-10px'], get: (s) => (s.items[s.sel] || {}).mg ?? '', set: (s, v) => { (s.items[s.sel] ||= {}).mg = v; } },
    { group: 'Выбранный элемент', id: 'pd', type: 'text', label: 'padding', prop: 'padding', when: (s) => s.sel != null, chips: ['0', '16px', '8px 24px', '24px 8px'], get: (s) => (s.items[s.sel] || {}).pd ?? '', set: (s, v) => { (s.items[s.sel] ||= {}).pd = v; } },
    { group: 'Выбранный элемент', id: 'long', type: 'toggle', label: 'Длинный текст внутри', when: (s) => s.sel != null, get: (s) => Boolean((s.items[s.sel] || {}).long), set: (s, v) => { (s.items[s.sel] ||= {}).long = v; } },
    { group: 'Выбранный элемент', id: 'reset', type: 'button', label: 'Сбросить элемент', when: (s) => s.sel != null, onClick: (s) => { delete s.items[s.sel]; } },
  ],
  onItemClick: (s, i) => { s.sel = s.sel === i ? null : i; },
  stages: (s) => [{
    container: {
      display: s.display,
      'grid-template-columns': s.cols,
      'grid-template-rows': s.rows,
      ...gapStyle(s.rowGap, s.colGap),
      'grid-auto-rows': s.autoRows,
      'grid-auto-columns': s.autoCols,
      'grid-auto-flow': s.flow,
      'justify-items': s.ji,
      'align-items': s.ai,
      'justify-content': s.jc,
      'align-content': s.ac,
      height: s.height === 'auto' ? '' : s.height,
      padding: s.pad ? `${s.pad}px` : '',
    },
    items: Array.from({ length: s.count }, (_, i) => {
      const o = s.items[i] || {}
      return {
        label: `.item-${i + 1}`,
        text: o.long ? LONG : '',
        sel: `.item-${i + 1}`,
        selected: s.sel === i,
        style: { 'grid-column': o.gc, 'grid-row': o.gr, width: o.w, height: o.h, 'min-width': o.minw, 'max-width': o.maxw, 'justify-self': o.js, 'align-self': o.as, margin: o.mg, padding: o.pd },
      }
    }),
  }],
  notes: [
    'Над колонками и справа от строк подписано, во сколько пикселей браузер превратил каждый трек. Оранжевые размеры — неявные треки: их создал браузер, потому что элементов больше, чем ячеек явной сетки.',
    'Попробуй поставить <code>grid-auto-flow: column</code>: элементы пойдут сверху вниз, а лишние создадут новые колонки размером <code>grid-auto-columns</code>.',
    'У <code>inline-grid</code> контейнер ужимается до содержимого, как строчный элемент. С треками <code>1fr</code> это заметно сразу.',
    '<code>width</code> и <code>height</code> у элемента задают его размер внутри ячейки. Пока они <code>auto</code>, элемент растянут на всю ячейку. С заданной шириной растяжение по горизонтали отключается, и положение элемента определяет <code>justify-self</code>. Проценты считаются от ячейки, а не от контейнера.',
  ],
},

{
  group: 'Контейнер',
  id: 'track-sizes',
  nav: 'Размеры треков',
  title: 'Размеры треков',
  lead: 'Одно и то же содержимое в трёх колонках. Для каждой колонки выбери размер и потяни ручку справа от сетки: видно, какие треки держат размер, какие растягиваются, а какие подстраиваются под текст.',
  state: { c1: 'auto', c2: '1fr', c3: 'max-content', gap: 12 },
  controls: [
    { group: 'Колонки', id: 'c1', type: 'select', label: 'Колонка 1', options: ['200px', '30%', 'auto', '1fr', '2fr', 'min-content', 'max-content', 'minmax(200px, 1fr)', 'minmax(0, 1fr)', 'fit-content(150px)'] },
    { group: 'Колонки', id: 'c2', type: 'select', label: 'Колонка 2', options: ['200px', '30%', 'auto', '1fr', '2fr', 'min-content', 'max-content', 'minmax(200px, 1fr)', 'minmax(0, 1fr)', 'fit-content(150px)'] },
    { group: 'Колонки', id: 'c3', type: 'select', label: 'Колонка 3', options: ['200px', '30%', 'auto', '1fr', '2fr', 'min-content', 'max-content', 'minmax(200px, 1fr)', 'minmax(0, 1fr)', 'fit-content(150px)'] },
    { group: 'Сцена', id: 'gap', type: 'range', label: 'gap', min: 0, max: 32, unit: 'px' },
  ],
  stages: (s) => [{
    container: { display: 'grid', 'grid-template-columns': `${s.c1} ${s.c2} ${s.c3}`, gap: `${s.gap}px` },
    items: [
      { text: 'Да', tone: 0 },
      { text: 'Средняя подпись', tone: 1 },
      { text: 'Длинное описание, которое занимает много места в строке', tone: 2 },
      { text: 'Колонка с текстом подлиннее', tone: 0 },
      { text: 'Ок', tone: 1 },
      { text: 'Коротко', tone: 2 },
    ],
  }],
  notes: [
    '<code>200px</code> и <code>30%</code> держат размер при любой ширине. Проценты считаются от ширины контейнера, без учёта gap, поэтому три колонки по <code>33%</code> вместе с gap вылезут за край.',
    '<code>auto</code> берёт размер по содержимому, а если в сетке нет <code>fr</code>, забирает остаток свободного места.',
    '<code>1fr</code> — доля свободного места, которое осталось после фиксированных треков и треков по содержимому. Минимум у <code>1fr</code> равен <code>auto</code>, поэтому длинное слово не даст колонке сжаться. <code>minmax(0, 1fr)</code> убирает этот минимум.',
    '<code>min-content</code> — ширина самого длинного слова, текст переносится по каждому пробелу. <code>max-content</code> — весь текст в одну строку.',
    '<code>fit-content(150px)</code> ведёт себя как <code>max-content</code>, но не шире 150px.',
  ],
},

{
  group: 'Контейнер',
  id: 'auto-fit-fill',
  nav: 'auto-fit и auto-fill',
  title: '<code>auto-fit</code> и <code>auto-fill</code>',
  lead: 'Обе записи сами считают, сколько колонок помещается в строку, и переносят остальные элементы на следующую, как <code>flex-wrap: wrap</code>. Разница видна, только когда элементов мало и они помещаются в одну строку. Поставь 2–3 элемента и растяни область просмотра.',
  video: 'Видео: <a href="https://www.youtube.com/watch?v=OZ6qKoq7RJU&t=685s" target="_blank" rel="noopener">auto-fit vs auto-fill</a>',
  state: { min: 140, count: 3, useMin: true, gap: 12 },
  controls: [
    { group: 'Сетка', id: 'min', type: 'range', label: 'Минимальная ширина колонки', min: 60, max: 320, step: 10, unit: 'px' },
    { group: 'Сетка', id: 'useMin', type: 'toggle', label: 'Обернуть минимум в <code>min(…, 100%)</code>' },
    { group: 'Сетка', id: 'gap', type: 'range', label: 'gap', min: 0, max: 32, unit: 'px' },
    { group: 'Сцена', id: 'count', type: 'range', label: 'Количество элементов', min: 1, max: 12 },
  ],
  stages: (s) => {
    const minV = s.useMin ? `min(${s.min}px, 100%)` : `${s.min}px`
    const items = Array.from({ length: s.count }, (_, i) => ({ label: String(i + 1) }))
    return ['auto-fit', 'auto-fill'].map((mode) => ({
      title: `.${mode}`,
      sel: `.${mode}`,
      container: { display: 'grid', 'grid-template-columns': `repeat(${mode}, minmax(${minV}, 1fr))`, gap: `${s.gap}px` },
      items,
    }))
  },
  notes: [
    '<code>auto-fit</code> схлопывает пустые колонки до 0px, и элементы растягиваются на всю строку, как при <code>flex-grow</code>. Под сценой схлопнутые треки отмечены пунктиром.',
    '<code>auto-fill</code> оставляет пустые колонки на месте. Элементы занимают столько ширины, сколько заняли бы при полной строке.',
    'Без <code>min(…, 100%)</code> контейнер уже минимальной ширины вылезает за край области просмотра. Сузь её ручкой до 120px. С <code>min()</code> колонка сжимается до ширины контейнера.',
  ],
},

{
  group: 'Контейнер',
  id: 'named-lines',
  nav: 'Именованные линии',
  title: 'Именованные линии',
  lead: 'Линиям сетки можно дать имена в квадратных скобках прямо в <code>grid-template-columns</code> и потом ставить элементы по именам вместо номеров. Одна линия может носить несколько имён: здесь <code>sidebar-end</code> и <code>content-start</code> — это одна и та же линия 2.',
  state: { sw: 220, bStart: 'content-start', bEnd: 'content-end', gap: 16 },
  controls: [
    { group: 'Элемент .banner', id: 'bStart', type: 'select', label: 'grid-column-start', options: ['sidebar-start', 'sidebar-end', 'content-start', 'content-end', '1', '2', '3', 'span 2', 'auto'] },
    { group: 'Элемент .banner', id: 'bEnd', type: 'select', label: 'grid-column-end', options: ['sidebar-start', 'sidebar-end', 'content-start', 'content-end', '1', '2', '3', 'span 2', 'auto'] },
    { group: 'Сетка', id: 'sw', type: 'range', label: 'Ширина сайдбара', min: 120, max: 360, step: 10, unit: 'px' },
    { group: 'Сетка', id: 'gap', type: 'range', label: 'gap', min: 0, max: 32, unit: 'px' },
  ],
  stages: (s) => [{
    container: {
      display: 'grid',
      'grid-template-columns': `[sidebar-start] ${s.sw}px\n[sidebar-end content-start] 1fr\n[content-end]`,
      gap: `${s.gap}px`,
    },
    items: [
      { label: '.banner', text: 'Баннер', sel: '.banner', tone: 3, style: { 'grid-column-start': s.bStart, 'grid-column-end': s.bEnd } },
      { label: '.sidebar', text: 'Меню', sel: '.sidebar', tone: 0, vstyle: { 'min-height': '120px' }, style: { 'grid-column-start': 'sidebar-start', 'grid-column-end': 'sidebar-end' } },
      { label: '.content', text: 'Основной контент', sel: '.content', tone: 2, style: { 'grid-column-start': 'content-start', 'grid-column-end': 'content-end' } },
    ],
  }],
  notes: [
    'Имена линий подписаны над номерами на сцене. Браузер показывает их и в вычисленном значении <code>grid-template-columns</code>.',
    'Если имени нет в сетке, браузер не ругается, а считает, что такая линия есть сразу за явной сеткой. Поставь <code>grid-column-end: sidebar-start</code> для <code>grid-column-start: content-end</code> и посмотри, куда уедет баннер.',
    'Из областей <code>grid-template-areas</code> браузер сам создаёт линии <code>&lt;имя&gt;-start</code> и <code>&lt;имя&gt;-end</code>, так что по ним тоже можно ставить элементы.',
  ],
},

{
  group: 'Контейнер',
  id: 'template-areas',
  nav: 'Именованные области',
  title: 'Именованные области',
  lead: 'В <code>grid-template-areas</code> сетка рисуется строками: каждая строка в кавычках — ряд сетки, каждое слово — ячейка. Элемент занимает область по имени через <code>grid-area</code>. Поменяй шаблон в поле или выбери готовый.',
  state: { areas: AREAS_CLASSIC, cols: '200px 1fr 1fr', gap: 12, ad: false },
  controls: [
    {
      group: 'Сетка', id: 'areas', type: 'textarea', label: 'grid-template-areas', rows: 4,
      validate: (v) => supports('grid-template-areas', v),
      invalidText: 'Браузер не принял шаблон и игнорирует всё свойство целиком. Чаще всего область получилась не прямоугольной или в строках разное количество ячеек.',
      chips: [
        { label: 'Классика', value: AREAS_CLASSIC, also: { cols: '200px 1fr 1fr' } },
        { label: 'Сайдбар справа', value: '"header header header"\n"content content sidebar"\n"footer footer footer"', also: { cols: '1fr 1fr 200px' } },
        { label: 'Пустая ячейка', value: '"header header header"\n"sidebar content ."\n"footer footer footer"', also: { cols: '200px 1fr 1fr' } },
        { label: 'Не прямоугольная', value: '"header header sidebar"\n"sidebar content content"\n"footer footer footer"', also: { cols: '200px 1fr 1fr' } },
        { label: 'Одна колонка', value: '"header"\n"content"\n"sidebar"\n"footer"', also: { cols: '1fr' } },
      ],
    },
    { group: 'Сетка', id: 'cols', type: 'text', label: 'grid-template-columns', prop: 'grid-template-columns', chips: ['200px 1fr 1fr', '1fr 1fr 200px', '1fr'] },
    { group: 'Сетка', id: 'gap', type: 'range', label: 'gap', min: 0, max: 32, unit: 'px' },
    { group: 'Элементы', id: 'ad', type: 'toggle', label: 'Добавить <code>.ad { grid-area: ad }</code>, которой нет в шаблоне' },
  ],
  stages: (s) => {
    const items: ItemSpec[] = [
      { label: '.header', sel: '.header', tone: 0, style: { 'grid-area': 'header' } },
      { label: '.sidebar', sel: '.sidebar', tone: 1, vstyle: { 'min-height': '90px' }, style: { 'grid-area': 'sidebar' } },
      { label: '.content', sel: '.content', tone: 2, style: { 'grid-area': 'content' } },
      { label: '.footer', sel: '.footer', tone: 3, style: { 'grid-area': 'footer' } },
    ]
    if (s.ad) items.push({ label: '.ad', sel: '.ad', tone: 4, style: { 'grid-area': 'ad' } })
    return [{ container: { display: 'grid', 'grid-template-columns': s.cols, 'grid-template-areas': s.areas, gap: `${s.gap}px` }, items }]
  },
  notes: [
    'Одинаковое имя в соседних ячейках — одна область. Точка <code>.</code> — пустая ячейка.',
    'Область должна быть прямоугольником. Если нет, браузер выбрасывает всё свойство, и элементы раскладываются автоматически, по одному в ячейку.',
    'Количество колонок задаёт шаблон областей. Если в <code>grid-template-columns</code> треков меньше, недостающие станут неявными и возьмут размер из <code>grid-auto-columns</code>.',
    'Элемент с именем области, которой нет в шаблоне, уходит за пределы явной сетки и создаёт там неявные треки.',
  ],
},

{
  group: 'Контейнер',
  id: 'template-shorthand',
  nav: 'Шорткат grid-template',
  title: 'Шорткат <code>grid-template</code>',
  lead: 'Одно свойство вместо трёх: сначала строки, после слэша колонки. В варианте с областями размер строки пишется сразу после её строки в кавычках. Под сценой видно, на какие три свойства браузер разложил шорткат.',
  state: { value: '"header header" 80px\n"sidebar content" 1fr\n/ 200px 1fr', gap: 12 },
  controls: [
    {
      group: 'Сетка', id: 'value', type: 'textarea', label: 'grid-template', rows: 4, prop: 'grid-template',
      chips: [
        { label: 'Области', value: '"header header" 80px\n"sidebar content" 1fr\n/ 200px 1fr' },
        { label: 'Три области', value: '"header header" 60px\n"sidebar content" 1fr\n"footer footer" 50px\n/ 220px 1fr' },
        { label: 'Без областей', value: '100px 1fr / 200px 1fr' },
        { label: 'С repeat', value: 'repeat(2, 80px) / repeat(3, 1fr)' },
      ],
    },
    { group: 'Сетка', id: 'gap', type: 'range', label: 'gap', min: 0, max: 32, unit: 'px' },
  ],
  stages: (s) => {
    const t = document.createElement('div').style
    t.setProperty('grid-template', s.value)
    const names = [...new Set(parseAreas(t.getPropertyValue('grid-template-areas')).flat().filter((n) => n !== '.'))]
    const items = names.length
      ? names.map((n, i) => ({ label: `.${n}`, sel: `.${n}`, tone: i, style: { 'grid-area': n } }))
      : Array.from({ length: 6 }, (_, i) => ({ label: String(i + 1) }))
    return [{ container: { display: 'grid', 'grid-template': s.value, gap: `${s.gap}px`, height: '300px' }, items }]
  },
  extra: (s) => {
    const t = document.createElement('div').style
    t.setProperty('grid-template', s.value)
    if (!t.getPropertyValue('grid-template-rows')) return ['Браузер не смог разобрать значение, поэтому шорткат не применился.']
    return [
      'Браузер разложил шорткат на три свойства:',
      { code: ['grid-template-rows', 'grid-template-columns', 'grid-template-areas'].map((p) => `${p}: ${t.getPropertyValue(p)};`).join('\n') },
    ]
  },
  notes: [
    'Шорткат сбрасывает все три свойства. Если до него задать <code>grid-template-areas</code>, а потом <code>grid-template: 100px 1fr / 200px 1fr</code>, области обнулятся до <code>none</code>.',
    'В записи с областями <code>repeat()</code> не работает ни для строк, ни для колонок: браузер отбросит всё значение. Без областей <code>repeat()</code> можно.',
  ],
},

{
  group: 'Контейнер',
  id: 'implicit-grid',
  nav: 'Явная и неявная сетка',
  title: 'Явная и неявная сетка',
  lead: 'Явная сетка — треки из <code>grid-template-*</code>. Когда элементов больше, чем ячеек, или элемент поставили за край, браузер достраивает неявные треки. Их размер задают <code>grid-auto-rows</code> и <code>grid-auto-columns</code>. Здесь явно описаны три колонки и одна строка 80px.',
  state: { count: 7, autoRows: '', autoCols: '', outside: false, long: false },
  controls: [
    { group: 'Неявные треки', id: 'autoRows', type: 'text', label: 'grid-auto-rows', prop: 'grid-auto-rows', chips: ['auto', '50px', 'minmax(50px, auto)', '120px'] },
    { group: 'Неявные треки', id: 'autoCols', type: 'text', label: 'grid-auto-columns', prop: 'grid-auto-columns', chips: ['auto', '80px', '1fr'] },
    { group: 'Элементы', id: 'count', type: 'range', label: 'Количество элементов', min: 1, max: 12 },
    { group: 'Элементы', id: 'outside', type: 'toggle', label: 'Поставить <code>.item-1</code> в колонку 5: <code>grid-column: 5</code>' },
    { group: 'Элементы', id: 'long', type: 'toggle', label: 'Длинный текст в <code>.item-5</code>' },
  ],
  stages: (s) => [{
    container: { display: 'grid', 'grid-template-columns': 'repeat(3, 1fr)', 'grid-template-rows': '80px', 'grid-auto-rows': s.autoRows, 'grid-auto-columns': s.autoCols, gap: '10px' },
    items: Array.from({ length: s.count }, (_, i) => ({
      label: `.item-${i + 1}`,
      sel: `.item-${i + 1}`,
      text: i === 4 && s.long ? LONG : '',
      style: i === 0 && s.outside ? { 'grid-column': '5' } : {},
    })),
  }],
  notes: [
    'Неявные строки без <code>grid-auto-rows</code> получают <code>auto</code>, то есть высоту по содержимому.',
    '<code>minmax(50px, auto)</code> — частый выбор для неявных строк: не ниже 50px, но растёт под длинный текст. Включи длинный текст и сравни с <code>50px</code>, где текст вылезет за элемент.',
    'Элемент в колонке 5 создаёт неявные колонки 4 и 5. Колонка 4 остаётся пустой, но всё равно существует.',
  ],
},

{
  group: 'Контейнер',
  id: 'auto-flow',
  nav: 'Порядок авторазмещения',
  title: '<code>grid-auto-flow</code> и <code>dense</code>',
  lead: 'Элементы без явных координат браузер раскладывает сам, по строкам или по колонкам. Широкие элементы оставляют дыры: если следующий элемент не помещается, браузер идёт дальше и назад не возвращается. <code>dense</code> разрешает вернуться и заполнить дыру более поздним маленьким элементом.',
  state: { flow: 'row', wide: true },
  controls: [
    { group: 'Контейнер', id: 'flow', type: 'seg', label: 'grid-auto-flow', options: ['row', 'row dense', 'column', 'column dense'] },
    { group: 'Элементы', id: 'wide', type: 'toggle', label: 'Включить широкие и высокие элементы (<code>.wide</code>, <code>.tall</code>)' },
  ],
  stages: (s) => {
    const kinds: Record<number, string> = { 1: 'wide', 3: 'wide3', 6: 'tall', 8: 'wide' }
    const styles: Record<string, Style> = { wide: { 'grid-column': 'span 2' }, wide3: { 'grid-column': 'span 3' }, tall: { 'grid-row': 'span 2' } }
    const sels: Record<string, string> = { wide: '.wide', wide3: '.wide-3', tall: '.tall' }
    return [{
      container: { display: 'grid', 'grid-template-columns': 'repeat(4, 1fr)', 'grid-template-rows': 'repeat(3, 56px)', 'grid-auto-rows': '56px', 'grid-auto-columns': '1fr', 'grid-auto-flow': s.flow, gap: '8px' },
      items: Array.from({ length: 12 }, (_, i) => {
        const k = s.wide ? kinds[i] : null
        return { label: String(i + 1), text: k ? sels[k] : '', sel: k ? sels[k] : null, tone: k ? 3 : 0, style: k ? styles[k] : {} }
      }),
    }]
  },
  notes: [
    'Номер на элементе — его место в разметке. С <code>dense</code> номера на сцене идут не по порядку: маленькие элементы заняли дыры перед широкими.',
    'При <code>column</code> элементы идут сверху вниз по трём строкам, а лишние создают новые колонки размером <code>grid-auto-columns</code>.',
    '<code>dense</code> меняет только визуальный порядок. Порядок для клавиатуры и скринридера остаётся как в разметке, поэтому для списков, где порядок важен, его лучше не включать.',
  ],
},

{
  group: 'Контейнер',
  id: 'alignment',
  nav: 'Выравнивание',
  title: 'Выравнивание',
  lead: 'Две пары свойств делают разное. <code>*-items</code> и <code>*-self</code> двигают элемент внутри его ячейки. <code>*-content</code> двигает все треки внутри контейнера и работает, только когда сетка меньше контейнера. Префикс <code>justify</code> — по горизонтали (inline-ось), <code>align</code> — по вертикали (block-ось).',
  video: 'Видео: <a href="https://www.youtube.com/watch?v=vNwoDkn7AIc&t=52s" target="_blank" rel="noopener">place-content vs place-items</a>',
  state: { ji: 'start', ai: 'center', jc: 'center', ac: 'space-between', js1: '', as1: '', tracks: 'fixed', shorthand: false },
  controls: [
    { group: 'Элементы в ячейках', id: 'ji', type: 'select', label: 'justify-items', options: ALIGN },
    { group: 'Элементы в ячейках', id: 'ai', type: 'select', label: 'align-items', options: ALIGN },
    { group: 'Вся сетка в контейнере', id: 'jc', type: 'select', label: 'justify-content', options: CONTENT },
    { group: 'Вся сетка в контейнере', id: 'ac', type: 'select', label: 'align-content', options: CONTENT },
    { group: 'Только .item-1', id: 'js1', type: 'select', label: 'justify-self', options: ALIGN },
    { group: 'Только .item-1', id: 'as1', type: 'select', label: 'align-self', options: ALIGN },
    { group: 'Сетка', id: 'tracks', type: 'seg', label: 'Треки', options: [['fixed', '110px × 70px'], ['fr', '1fr × 1fr']] },
    { group: 'Сетка', id: 'shorthand', type: 'toggle', label: 'Писать шорткатами <code>place-*</code>' },
  ],
  stages: (s) => {
    const pair = (a: string, j: string) => (!a && !j ? '' : (a || 'normal') === (j || 'normal') ? (a || j) : `${a || 'normal'} ${j || 'normal'}`)
    const c = s.shorthand
      ? { 'place-items': pair(s.ai, s.ji), 'place-content': pair(s.ac, s.jc) }
      : { 'justify-items': s.ji, 'align-items': s.ai, 'justify-content': s.jc, 'align-content': s.ac }
    const self = s.shorthand ? { 'place-self': pair(s.as1, s.js1) } : { 'justify-self': s.js1, 'align-self': s.as1 }
    return [{
      container: {
        display: 'grid',
        'grid-template-columns': s.tracks === 'fixed' ? 'repeat(3, 110px)' : 'repeat(3, 1fr)',
        'grid-template-rows': s.tracks === 'fixed' ? 'repeat(2, 70px)' : 'repeat(2, 1fr)',
        gap: '8px',
        height: '300px',
        ...c,
      },
      items: Array.from({ length: 6 }, (_, i) => ({ label: `.item-${i + 1}`, sel: i === 0 ? '.item-1' : null, tone: i === 0 ? 3 : 0, style: i === 0 ? self : {} })),
    }]
  },
  extra: (_s, recs) => {
    const r = recs[0]
    if (!r || !r.info) return []
    const { cols, rows, cs } = r.info
    const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)
    const freeX = r.grid.clientWidth - sum(cols.sizes) - gapPx(cs.columnGap) * Math.max(0, cols.sizes.length - 1)
    const freeY = r.grid.clientHeight - sum(rows.sizes) - gapPx(cs.rowGap) * Math.max(0, rows.sizes.length - 1)
    const say = (v: number, prop: string) => (Math.round(v) > 0 ? `${Math.round(v)}px, его распределяет <code>${prop}</code>` : `0px, <code>${prop}</code> нечего распределять`)
    return [`Свободное место по горизонтали: ${say(freeX, 'justify-content')}.`, `Свободное место по вертикали: ${say(freeY, 'align-content')}.`]
  },
  notes: [
    'По умолчанию элементы растянуты на всю ячейку (<code>stretch</code>). Как только задаёшь <code>start</code>, <code>center</code> или <code>end</code>, элемент ужимается до содержимого, и становится видна ячейка вокруг.',
    'Переключи треки на <code>1fr</code>: треки забирают всё свободное место, и <code>*-content</code> перестаёт что-либо менять.',
    'В шорткате <code>place-items: center start</code> первым идёт значение для <code>align</code>, вторым для <code>justify</code>. Одно значение ставится в оба.',
  ],
},


{
  group: 'Элемент',
  id: 'placement',
  nav: 'Размещение по линиям',
  title: 'Размещение по линиям',
  lead: 'Элемент ставится между линиями: с какой линии начать и на какой закончить. Вместо конечной линии можно написать <code>span N</code> — сколько треков занять. Отрицательные номера считаются с конца явной сетки, они подписаны снизу и справа.',
  state: { notation: 'short', cs: '2', ce: 'span 2', rs: '1', re: '3' },
  controls: [
    { group: 'Колонки', id: 'cs', type: 'text', label: 'grid-column-start', prop: 'grid-column-start', chips: ['auto', '1', '2', '-3', 'span 2'] },
    { group: 'Колонки', id: 'ce', type: 'text', label: 'grid-column-end', prop: 'grid-column-end', chips: ['auto', '4', '-1', 'span 2', 'span 3'] },
    { group: 'Строки', id: 'rs', type: 'text', label: 'grid-row-start', prop: 'grid-row-start', chips: ['auto', '1', '2', '-2', 'span 2'] },
    { group: 'Строки', id: 're', type: 'text', label: 'grid-row-end', prop: 'grid-row-end', chips: ['auto', '3', '-1', 'span 2'] },
    { group: 'Запись в коде', id: 'notation', type: 'seg', label: 'Форма записи', options: [['long', 'четыре свойства'], ['short', 'grid-column / grid-row'], ['area', 'grid-area']] },
  ],
  stages: (s) => {
    const v = (x: unknown) => (isSet(x) ? x : 'auto')
    const style = s.notation === 'long'
      ? { 'grid-column-start': s.cs, 'grid-column-end': s.ce, 'grid-row-start': s.rs, 'grid-row-end': s.re }
      : s.notation === 'short'
        ? { 'grid-column': `${v(s.cs)} / ${v(s.ce)}`, 'grid-row': `${v(s.rs)} / ${v(s.re)}` }
        : { 'grid-area': `${v(s.rs)} / ${v(s.cs)} / ${v(s.re)} / ${v(s.ce)}` }
    return [{
      negLines: true,
      container: { display: 'grid', 'grid-template-columns': 'repeat(5, 1fr)', 'grid-template-rows': 'repeat(4, 56px)', gap: '8px' },
      items: [
        { label: '.target', sel: '.target', tone: 3, selected: true, style },
        ...Array.from({ length: 8 }, (_, i) => ({ label: String(i + 1), tone: 0 })),
      ],
    }]
  },
  extra: (s) => {
    const v = (x: unknown) => (isSet(x) ? x : 'auto')
    return [
      'Три одинаковые записи. Порядок в <code>grid-area</code>: начало строки, начало колонки, конец строки, конец колонки.',
      { code: `grid-column-start: ${v(s.cs)};\ngrid-column-end: ${v(s.ce)};\ngrid-row-start: ${v(s.rs)};\ngrid-row-end: ${v(s.re)};\n\ngrid-column: ${v(s.cs)} / ${v(s.ce)};\ngrid-row: ${v(s.rs)} / ${v(s.re)};\n\ngrid-area: ${v(s.rs)} / ${v(s.cs)} / ${v(s.re)} / ${v(s.ce)};` },
    ]
  },
  notes: [
    '<code>grid-column: 1 / -1</code> — от первой до последней линии явной сетки, то есть на всю ширину. Это стандартный способ растянуть шапку или подвал.',
    '<code>grid-column: span 2</code> без начала — занять две колонки там, куда элемент попадёт при авторазмещении.',
    'Элементы с номерами без координат обтекают <code>.target</code>: браузер сначала ставит элементы с явными координатами, потом раскладывает остальные по свободным ячейкам.',
    'Если конец меньше начала, например <code>grid-column: 4 / 2</code>, браузер просто меняет их местами.',
  ],
},

{
  group: 'Элемент',
  id: 'overlap',
  noSize: true,
  nav: 'Наложение элементов',
  title: 'Наложение элементов',
  lead: 'Два элемента с одинаковыми координатами занимают одну ячейку и ложатся друг на друга. Так делают подпись поверх картинки без <code>position: absolute</code>: высоту задаёт картинка, а подпись выравнивается внутри той же ячейки.',
  state: { area: true, as: 'end', js: 'stretch', front: 'caption' },
  controls: [
    { group: 'Подпись', id: 'area', type: 'toggle', label: '<code>grid-area: 1 / 1 / 2 / 2</code> у подписи' },
    { group: 'Подпись', id: 'as', type: 'select', label: 'align-self', options: ALIGN },
    { group: 'Подпись', id: 'js', type: 'select', label: 'justify-self', options: ALIGN },
    { group: 'Порядок слоёв', id: 'front', type: 'seg', label: 'Сверху', options: [['caption', 'подпись'], ['photo', 'картинка (z-index: 1)']] },
  ],
  stages: (s) => [{
    width: 72,
    container: { display: 'grid' },
    items: [
      { label: '.photo', sel: '.photo', vstyle: { background: 'var(--pgx-photo)', 'aspect-ratio': '16 / 9', color: 'var(--surface)', border: '0' }, style: { 'grid-area': '1 / 1 / 2 / 2', 'z-index': s.front === 'photo' ? '1' : '' } },
      { label: '.caption', text: 'Подпись лежит в той же ячейке, что и картинка', sel: '.caption', vstyle: { background: 'var(--pgx-caption-bg)', color: 'var(--pgx-caption-fg)', margin: '12px' }, style: { 'grid-area': s.area ? '1 / 1 / 2 / 2' : '', 'align-self': s.as, 'justify-self': s.js } },
    ],
  }],
  notes: [
    'Позже в разметке — выше по слоям. <code>z-index</code> у элементов сетки работает без <code>position</code>.',
    'Выключи <code>grid-area</code> у подписи: она уйдёт в следующую неявную строку под картинкой.',
    '<code>margin</code> у подписи в коде не показан, он здесь только для вида.',
  ],
},


{
  group: 'Готовые раскладки',
  id: 'classic',
  nav: 'Классический layout',
  title: 'Классический layout',
  lead: 'Шапка, меню слева, контент и подвал. Одна и та же раскладка тремя способами: через области, через номера линий и через имена линий. На сцене результат один, меняется только CSS.',
  state: { method: 'areas', sw: 200, gap: 12, mobile: false, stretch: true },
  controls: [
    { group: 'Способ', id: 'method', type: 'seg', label: 'Как описана сетка', options: [['areas', 'области'], ['coords', 'номера линий'], ['names', 'имена линий']] },
    { group: 'Сетка', id: 'sw', type: 'range', label: 'Ширина меню', min: 120, max: 320, step: 10, unit: 'px' },
    { group: 'Сетка', id: 'gap', type: 'range', label: 'gap', min: 0, max: 32, unit: 'px' },
    { group: 'Сетка', id: 'stretch', type: 'toggle', label: 'Прижать подвал к низу: <code>grid-template-rows</code> + <code>height</code>' },
    { group: 'Сетка', id: 'mobile', type: 'toggle', label: 'Мобильная версия в одну колонку' },
  ],
  stages: (s) => {
    const m = s.mobile
    const rows = s.stretch ? (m ? 'auto auto 1fr auto' : 'auto 1fr auto') : ''
    const base = { display: 'grid', 'grid-template-columns': m ? '1fr' : `${s.sw}px 1fr`, 'grid-template-rows': rows, gap: `${s.gap}px`, height: s.stretch ? '360px' : '' }
    const items: ItemSpec[] = [
      { label: '.header', text: 'Шапка', sel: '.header', tone: 0 },
      { label: '.sidebar', text: 'Меню', sel: '.sidebar', tone: 1 },
      { label: '.content', text: 'Основной контент страницы', sel: '.content', tone: 2, vstyle: { 'min-height': '80px' } },
      { label: '.footer', text: 'Подвал', sel: '.footer', tone: 3 },
    ]
    let container: Style = base
    if (s.method === 'areas') {
      container = { ...base, 'grid-template-areas': m ? '"header"\n"sidebar"\n"content"\n"footer"' : '"header header"\n"sidebar content"\n"footer footer"' };
      ['header', 'sidebar', 'content', 'footer'].forEach((n, i) => { items[i].style = { 'grid-area': n }; })
    } else if (s.method === 'coords') {
      const pos = m ? ['1 / -1', '1 / -1', '1 / -1', '1 / -1'] : ['1 / 3', '1 / 2', '2 / 3', '1 / 3']
      pos.forEach((p, i) => { items[i].style = { 'grid-column': p }; })
    } else {
      container = { ...base, 'grid-template-columns': m ? '[sidebar-start content-start] 1fr [sidebar-end content-end]' : `[sidebar-start] ${s.sw}px\n[sidebar-end content-start] 1fr\n[content-end]` }
      items[0].style = { 'grid-column': 'sidebar-start / content-end' }
      items[1].style = { 'grid-column': 'sidebar-start / sidebar-end' }
      items[2].style = { 'grid-column': 'content-start / content-end' }
      items[3].style = { 'grid-column': 'sidebar-start / content-end' }
    }
    return [{ container, items }]
  },
  notes: [
    'Области читаются как картинка раскладки, и мобильная версия меняет только шаблон, элементы не трогаются.',
    'Номера линий короче, но для мобильной версии приходится переписывать координаты у каждого элемента.',
    'Имена линий хороши, когда разметка большая и номера легко перепутать. Как и у областей, мобильная версия меняет только контейнер.',
    'Строки нигде не описаны, кроме варианта с прижатым подвалом. Без них все строки неявные и получают высоту по содержимому.',
  ],
},

{
  group: 'Готовые раскладки',
  id: 'cards',
  nav: 'Карточки',
  title: 'Карточки',
  lead: 'Сетка карточек, которая сама подстраивает количество колонок под ширину, без медиазапросов. Сравни с фиксированными колонками: потяни ручку справа от сетки.',
  video: 'Видео: <a href="https://www.youtube.com/watch?v=OZ6qKoq7RJU&t=685s" target="_blank" rel="noopener">auto-fit vs auto-fill</a>',
  state: { method: 'auto-fit', min: 220, n: 4, count: 5, gap: 16, useMin: true },
  controls: [
    { group: 'Способ', id: 'method', type: 'seg', label: 'grid-template-columns', options: [['auto-fit', 'repeat(auto-fit, …)'], ['auto-fill', 'repeat(auto-fill, …)'], ['fixed', 'repeat(N, 1fr)']] },
    { group: 'Способ', id: 'min', type: 'range', label: 'Минимальная ширина карточки', min: 120, max: 360, step: 10, unit: 'px', when: (s) => s.method !== 'fixed' },
    { group: 'Способ', id: 'useMin', type: 'toggle', label: 'Обернуть минимум в <code>min(…, 100%)</code>', when: (s) => s.method !== 'fixed' },
    { group: 'Способ', id: 'n', type: 'range', label: 'Количество колонок', min: 1, max: 6, when: (s) => s.method === 'fixed' },
    { group: 'Сцена', id: 'count', type: 'range', label: 'Количество карточек', min: 1, max: 12 },
    { group: 'Сцена', id: 'gap', type: 'range', label: 'gap', min: 0, max: 32, unit: 'px' },
  ],
  stages: (s) => {
    const minV = s.useMin ? `min(${s.min}px, 100%)` : `${s.min}px`
    const cols = s.method === 'fixed' ? `repeat(${s.n}, 1fr)` : `repeat(${s.method}, minmax(${minV}, 1fr))`
    const titles = ['Отпуск', 'Больничный', 'Командировка', 'Перевод', 'Увольнение', 'Приём', 'Премия', 'Обучение', 'Аттестация', 'Совмещение', 'Декрет', 'Простой']
    return [{
      container: { display: 'grid', 'grid-template-columns': cols, gap: `${s.gap}px` },
      items: Array.from({ length: s.count }, (_, i) => ({ label: titles[i], text: 'Короткое описание карточки в две строки', sel: '.card', tone: i, vstyle: { 'min-height': '96px' } })),
    }]
  },
  notes: [
    '<code>minmax(250px, 1fr)</code>: колонка не уже 250px, а остаток строки делится поровну. Помещается три по 250px — будет три колонки, иначе перенос.',
    '<code>min(250px, 100%)</code> нужен для узких экранов. Если контейнер уже 250px, колонка сжимается до его ширины и не создаёт горизонтальный скролл. Выключи эту галочку и сузь область просмотра ручкой до 160px.',
    'При фиксированном <code>repeat(4, 1fr)</code> на узком экране карточки сжимаются до нечитаемых, и для мобильной версии нужен медиазапрос.',
  ],
},

{
  group: 'Готовые раскладки',
  id: 'gallery',
  nav: 'Галерея',
  title: 'Галерея',
  lead: 'Плитки разного размера в сетке с фиксированной высотой строк. Кликни по плитке, чтобы поменять её размер: обычная, широкая, высокая, большая. С <code>dense</code> маленькие плитки заполняют дыры, которые оставили большие.',
  state: { method: 'dense', cols: 4, rowH: 90, gap: 10, sizes: { 0: 'big', 3: 'wide', 6: 'tall', 9: 'big' } },
  controls: [
    { group: 'Способ', id: 'method', type: 'seg', label: 'Как размещены большие плитки', options: [['dense', 'span + dense'], ['span', 'span без dense'], ['manual', 'вручную по линиям']] },
    { group: 'Сетка', id: 'cols', type: 'range', label: 'Колонок', min: 2, max: 6 },
    { group: 'Сетка', id: 'rowH', type: 'range', label: 'grid-auto-rows', min: 50, max: 140, step: 10, unit: 'px' },
    { group: 'Сетка', id: 'gap', type: 'range', label: 'gap', min: 0, max: 24, unit: 'px' },
    { group: 'Сетка', id: 'reset', type: 'button', label: 'Сделать все плитки обычными', onClick: (s) => { s.sizes = {}; } },
  ],
  onItemClick: (s, i) => {
    if (s.method === 'manual') return
    const order = ['', 'wide', 'tall', 'big']
    const next = order[(order.indexOf(s.sizes[i] || '') + 1) % order.length]
    if (next) s.sizes[i] = next; else delete s.sizes[i]
  },
  stages: (s) => {
    const styles: Record<string, Style> = { big: { 'grid-column': 'span 2', 'grid-row': 'span 2' }, wide: { 'grid-column': 'span 2' }, tall: { 'grid-row': 'span 2' } }
    const words: Record<string, string> = { big: 'большая', wide: 'широкая', tall: 'высокая' }
    const container = { display: 'grid', 'grid-template-columns': `repeat(${s.cols}, 1fr)`, 'grid-auto-rows': `${s.rowH}px`, 'grid-auto-flow': s.method === 'dense' ? 'dense' : '', gap: `${s.gap}px` }
    const items = Array.from({ length: 14 }, (_, i) => {
      if (s.method === 'manual') {
        return i === 0
          ? { label: '1', text: '.item-1', sel: '.item-1', tone: 3, click: false, style: { 'grid-column': '1 / 3', 'grid-row': '1 / 3' } }
          : { label: String(i + 1), tone: (i % 3) + 4, click: false }
      }
      const k = s.sizes[i]
      return { label: String(i + 1), text: k ? `.${k} · ${words[k]}` : '', sel: k ? `.${k}` : null, tone: k ? 3 : (i % 3) + 4, style: k ? styles[k] : {} }
    })
    return [{ container, items }]
  },
  notes: [
    'Без <code>dense</code> плитка, которая не влезла в остаток строки, уходит на следующую строку, а справа остаётся дыра.',
    'Ручное размещение (<code>grid-column: 1 / 3; grid-row: 1 / 3</code>) жёстко ставит плитку в угол. Подходит для одной главной плитки, но не для списка, который приходит с бэкенда.',
    'Номера на плитках — порядок в разметке. С <code>dense</code> он расходится с визуальным порядком.',
  ],
},

{
  group: 'Готовые раскладки',
  id: 'holy-grail',
  nav: 'Holy Grail',
  title: 'Holy Grail layout',
  lead: 'Шапка и подвал на всю ширину, между ними три колонки: меню, контент и боковая панель. Боковые колонки гибкие в пределах <code>minmax()</code>, контент забирает остаток. Потяни ручку справа от сетки и смотри на ширины колонок над сеткой.',
  state: { min: 150, max: 250, gap: 12 },
  controls: [
    { group: 'Боковые колонки', id: 'min', type: 'range', label: 'Минимум в minmax()', min: 80, max: 240, step: 10, unit: 'px' },
    { group: 'Боковые колонки', id: 'max', type: 'range', label: 'Максимум в minmax()', min: 150, max: 360, step: 10, unit: 'px' },
    { group: 'Сцена', id: 'gap', type: 'range', label: 'gap', min: 0, max: 32, unit: 'px' },
  ],
  stages: (s) => {
    const side = `minmax(${s.min}px, ${Math.max(s.min, s.max)}px)`
    return [{
      container: { display: 'grid', 'grid-template-columns': `${side} 1fr ${side}`, 'grid-template-rows': 'auto 1fr auto', gap: `${s.gap}px`, height: '340px' },
      items: [
        { label: '.header', text: 'Шапка', sel: '.header', tone: 0, style: { 'grid-column': '1 / -1' } },
        { label: '.nav', text: 'Меню', sel: '.nav', tone: 1 },
        { label: '.main', text: 'Основной контент', sel: '.main', tone: 2 },
        { label: '.aside', text: 'Боковая панель', sel: '.aside', tone: 4 },
        { label: '.footer', text: 'Подвал', sel: '.footer', tone: 3, style: { 'grid-column': '1 / -1' } },
      ],
    }]
  },
  notes: [
    'Пока места хватает, боковые колонки растут до максимума из <code>minmax()</code>, и только остаток уходит контенту.',
    'Когда места мало, боковые колонки сжимаются до минимума, а дальше сетка вылезает за контейнер. Для мобильной версии здесь всё равно нужен медиазапрос с одной колонкой.',
    'Шапка и подвал растянуты через <code>grid-column: 1 / -1</code>, строки — через <code>auto 1fr auto</code>, чтобы контент занял всю высоту между ними.',
  ],
},

{
  group: 'Готовые раскладки',
  id: 'auto-placement',
  nav: 'Без явных координат',
  title: 'Раскладка без явных координат',
  lead: 'Самый частый случай: у контейнера описаны только колонки, у элементов нет никаких координат. Браузер кладёт элементы по одному в ячейку слева направо и сам добавляет строки.',
  state: { n: 3, count: 7, gap: 12 },
  controls: [
    { group: 'Сетка', id: 'n', type: 'range', label: 'repeat(N, 1fr)', min: 1, max: 6 },
    { group: 'Сетка', id: 'gap', type: 'range', label: 'gap', min: 0, max: 32, unit: 'px' },
    { group: 'Сцена', id: 'count', type: 'range', label: 'Количество элементов', min: 1, max: 18 },
  ],
  stages: (s) => [{
    container: { display: 'grid', 'grid-template-columns': `repeat(${s.n}, 1fr)`, gap: `${s.gap}px` },
    items: Array.from({ length: s.count }, (_, i) => ({ label: String(i + 1), tone: i % 6 })),
  }],
  notes: [
    'Все строки здесь неявные: <code>grid-template-rows</code> не задан, поэтому в строке «Строки» все чипы оранжевые.',
  ],
},


{
  group: 'Справка',
  id: 'terms',
  nav: 'Термины',
  title: 'Термины',
  static: { kind: 'dl', items: [
      ['Grid-контейнер', 'Элемент с <code>display: grid</code> или <code>inline-grid</code>. Его прямые дети становятся элементами сетки.'],
      ['Трек', 'Одна колонка или одна строка сетки. Размеры треков задают <code>grid-template-columns</code> и <code>grid-template-rows</code>.'],
      ['Линия', 'Граница между треками. Нумеруется с 1 слева и сверху, отрицательными числами с конца явной сетки. Линии можно дать имя.'],
      ['Ячейка', 'Пересечение одной колонки и одной строки.'],
      ['Область', 'Прямоугольник из нескольких ячеек. Именованные области задаёт <code>grid-template-areas</code>.'],
      ['Gap', 'Промежуток между треками. Это не трек, в нём ничего нельзя разместить.'],
      ['Явная сетка', 'Треки, которые описаны в <code>grid-template-*</code>.'],
      ['Неявная сетка', 'Треки, которые браузер добавил сам, когда элементов больше, чем ячеек, или элемент поставили за край. Их размер задают <code>grid-auto-rows</code> и <code>grid-auto-columns</code>.'],
      ['fr', 'Доля свободного места в контейнере, которое осталось после треков с фиксированным размером и размером по содержимому.'],
      ['Inline-ось', 'Направление текста, в русском и украинском — по горизонтали. Вдоль неё работают свойства <code>justify-*</code>.'],
      ['Block-ось', 'Направление, в котором идут блоки, — по вертикали. Вдоль неё работают свойства <code>align-*</code>.'],
      ['Авторазмещение', 'Как браузер раскладывает элементы без явных координат. Управляется <code>grid-auto-flow</code>.'],
    ] },
}
]
