import type { ControlDef, State, StageRec } from '../engine/types'
import type { FlexGeometry } from './geometry'

/** Допустимые значения свойств и тексты подсказок для демо Flexbox. */
export const JC = ['', 'flex-start', 'flex-end', 'center', 'space-between', 'space-around', 'space-evenly']
export const AI = ['', 'flex-start', 'flex-end', 'center', 'stretch', 'baseline']
export const AC = ['', 'flex-start', 'flex-end', 'center', 'space-between', 'space-around', 'space-evenly', 'stretch']
export const AS = ['', 'auto', 'flex-start', 'flex-end', 'center', 'baseline', 'stretch']
export const DIRS = ['', 'row', 'row-reverse', 'column', 'column-reverse']
export const WRAPS = ['', 'nowrap', 'wrap', 'wrap-reverse']
export const TXT = ['Короткий', 'Средний по длине', 'Длинный текст внутри элемента, чтобы было видно размер']
export const LONG = 'Очень длинный текст внутри элемента, чтобы было видно, как элемент подстраивается под содержимое'

/** Размер элемента по главной оси в пикселях, как его отрисовал браузер. */
export const mainSize = (rec: StageRec, i: number): number => {
  const r = rec.itemEls[i].getBoundingClientRect()
  return (rec.flex as FlexGeometry).horiz ? r.width : r.height
}

/** Контрол выбранного элемента: читает и пишет `items[sel][id]` и виден, пока элемент выбран. */
export const selCtl = (id: string, extra: Partial<ControlDef> & { type: string }): ControlDef => ({
  group: 'Выбранный элемент',
  id,
  when: (s: State) => s.sel != null,
  get: (s: State) => (s.items[s.sel] || {})[id] ?? '',
  set: (s: State, v: unknown) => { (s.items[s.sel] ||= {})[id] = v },
  ...extra,
})

export const JC_TEXT: Record<string, string> = {
  '': 'Значение не задано: <code>normal</code> во flexbox работает как <code>flex-start</code>.',
  'flex-start': 'Элементы прижаты к началу главной оси.',
  'flex-end': 'Элементы прижаты к концу главной оси.',
  center: 'Элементы собраны по центру главной оси.',
  'space-between': 'Первый элемент у начала, последний у конца, остальные распределены между ними поровну.',
  'space-around': 'Вокруг каждого элемента одинаковое место, поэтому от краёв отступ вдвое меньше, чем между соседями.',
  'space-evenly': 'Промежутки между элементами и от краёв одинаковые.',
}
export const AI_TEXT: Record<string, string> = {
  '': 'Значение не задано: <code>normal</code> во flexbox работает как <code>stretch</code>.',
  'flex-start': 'Элементы прижаты к началу поперечной оси, у <code>row</code> это верх.',
  'flex-end': 'Элементы прижаты к концу поперечной оси, у <code>row</code> это низ.',
  center: 'Элементы выровнены по центру строки.',
  stretch: 'Элементы без заданной высоты растянуты на всю строку.',
  baseline: 'Элементы выровнены по базовой линии текста: у них разный размер шрифта, а строки текста лежат на одной линии.',
}
export const AC_TEXT: Record<string, string> = {
  '': 'Значение не задано: <code>normal</code> во flexbox работает как <code>stretch</code>, строки растянуты и заполняют контейнер.',
  stretch: 'Строки растянуты, лишнее место поделено между ними поровну.',
  'flex-start': 'Все строки прижаты к началу контейнера.',
  'flex-end': 'Все строки прижаты к концу контейнера.',
  center: 'Строки собраны по центру контейнера.',
  'space-between': 'Первая строка у начала, последняя у конца, остальные между ними поровну.',
  'space-around': 'Вокруг каждой строки одинаковое место, от краёв вдвое меньше, чем между строками.',
  'space-evenly': 'Промежутки между строками и от краёв одинаковые.',
}