/** Типы описания сцены. Конфиги Flexbox и Grid пишутся в этих типах, движок их исполняет. */

/** Состояние демо: плоский объект значений контролов. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type State = Record<string, any>

/** Набор CSS-свойств. Пустое значение (`''`, null, undefined) означает «не задано». */
export type Style = Record<string, string | number | null | undefined>

export interface ItemSpec {
  /** Жирная подпись внутри элемента. */
  label?: string
  /** Обычный текст под подписью. */
  text?: string
  /** CSS-селектор элемента: попадает в вывод CSS и HTML и в заголовок инспектора. */
  sel?: string | null
  /** Цвет элемента, номер от 0 до 5. */
  tone?: number
  selected?: boolean
  /** false отключает клик по элементу, даже если у демо есть onItemClick. */
  click?: boolean
  /** Стиль, который попадает и на сцену, и в вывод CSS. */
  style?: Style
  /** Стиль только для вида на сцене, в вывод CSS не попадает. */
  vstyle?: Style
  /** Вложенный элемент (карточка внутри колонки). */
  inner?: { sel?: string; text?: string; style?: Style; vstyle?: Style }
}

export interface StageSpec {
  /** Подпись над сценой и в заголовке инспектора. */
  title?: string
  sel?: string
  comment?: string
  container: Style
  /** Стиль всех элементов сразу, выводится правилом `.sel > *`. */
  itemsAll?: Style
  items: ItemSpec[]
  /** Ширина рамки сцены в процентах, по умолчанию 100. */
  width?: number
  /** Grid: подписывать линии отрицательными номерами. */
  negLines?: boolean
  /** Flexbox: что рисовать поверх сцены. */
  show?: { axes?: boolean; free?: boolean; lines?: boolean }
}

export interface ControlDef {
  group?: string
  id: string
  /** seg, select, range, toggle, text, textarea, button, note. */
  type: string
  label?: string
  options?: (string | [string, string])[]
  min?: number
  max?: number
  step?: number
  unit?: string
  rows?: number
  /** Свойство CSS, которым проверяется введённое значение. */
  prop?: string
  chips?: (string | { label: string; value: string; also?: State })[]
  validate?: (value: string, state: State) => boolean
  invalidText?: string
  when?: (state: State) => boolean
  get?: (state: State) => unknown
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  set?: (state: State, value: any) => void
  /** note: текст из состояния. */
  text?: (state: State) => string
  /** button. */
  onClick?: (state: State) => void
}

export type ExtraPart = string | { code: string }

export interface StaticBlock {
  kind: 'list' | 'dl'
  /** list: строки с HTML. dl: пары [термин, HTML]. */
  items: (string | [string, string])[]
}

export interface DemoDef {
  id: string
  /** Группа в списке демо. */
  group: string
  nav: string
  /** HTML заголовка: допустим `<code>`. */
  title: string
  lead?: string
  video?: string
  notes?: string[]
  /** Статичный раздел без сцены. */
  static?: StaticBlock
  /** Не добавлять контролы «Размер всех элементов». */
  noSize?: boolean
  /** Flexbox: подсказки на сцене по умолчанию. */
  view?: { axes?: boolean; free?: boolean; lines?: boolean }
  state?: State
  controls?: ControlDef[]
  stages?: (state: State) => StageSpec[]
  extra?: (state: State, recs: StageRec[]) => ExtraPart[]
  onItemClick?: (state: State, index: number, item: ItemSpec) => void
}

export interface DemoGroup {
  title: string
  demos: DemoDef[]
}

/** Сцена после отрисовки: элементы DOM и результаты замеров. */
export interface StageRec {
  spec: StageSpec
  si: number
  stageEl: HTMLElement
  body: HTMLElement
  frame: HTMLElement
  ghost: HTMLElement
  axes: HTMLElement
  grid: HTMLElement
  insp: HTMLElement
  probe: HTMLElement
  readout: HTMLElement
  handle: HTMLElement
  itemEls: HTMLElement[]
  vpOut: HTMLElement
  vpSet: (value: string) => void
  /* Результаты замеров заполняет домен: Flexbox кладёт геометрию строк, Grid треки. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  info?: any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  flex?: any
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  geo?: any
}

export interface ControlRt {
  def: ControlDef
  el: HTMLElement
  get: (state: State) => unknown
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  set: (state: State, value: any) => void
  refresh: (state: State) => void
}

/** Рабочий экземпляр демо: состояние, DOM и подключённые обработчики. У каждой песочницы на странице свои. */
export interface Demo {
  def: DemoDef
  id: string
  /** Уникальный префикс для id полей: на странице может быть несколько песочниц. */
  uid: string
  domain: Domain
  state: State
  controls: ControlRt[]
  controlDefs: ControlDef[]
  groupEls: { el: HTMLElement; list: ControlRt[] }[]
  stages: (state: State) => StageSpec[]
  recs: StageRec[]
  specs: StageSpec[]
  viewW: number | null
  pin: { si: number; ii: number } | null
  hover: { si: number; ii: number } | null
  raf: number
  built: boolean
  section: HTMLElement
  stagesEl: HTMLElement
  extraEl: HTMLElement
  codeSlot: HTMLElement
  update: () => void
  redraw: () => void
  inspect: () => void
}

/** Всё, что движок не знает о Flexbox или Grid. */
export interface Domain {
  kind: 'flex' | 'grid'
  /** Добавляет демо специфичные контролы и оборачивает сцены. */
  prepare: (d: Demo) => void
  /** Рисует оверлей поверх сцены и замеряет раскладку. */
  drawOverlay: (rec: StageRec) => void
  containerBlock: (rec: StageRec) => HTMLElement
  itemBlock: (rec: StageRec, index: number) => HTMLElement
  /** Подсветка padding и gap контейнера. */
  drawContainerBox: (rec: StageRec) => void
  /** Часть подписи раскладки: если она изменилась после отрисовки, оверлей устарел. */
  layoutSig: (rec: StageRec) => string
  hints: { inspect: string; html: string }
}
