/**
 * Данные и расчёт для TradeoffBoard: как повышение приоритета одной архитектурной характеристики
 * давит на другие (conflict) или помогает им (synergy).
 *
 * Каждая связь помечена источником:
 *   book  книга «Fundamentals of Software Architecture» (Richards, Ford): глава о trade-offs,
 *         составные характеристики (agility, time to market) и звёздные таблицы стилей;
 *   open  открытые источники: CAP и PACELC, классические компромиссы security и usability и т. п.
 * Вес 1 или 2 показывает силу связи, а не точное число: модель учебная.
 */

export type Group = 'operational' | 'data' | 'structural' | 'process' | 'cross' | 'economic'
export type Source = 'book' | 'open'

export interface Characteristic {
  id: string
  name: string
  group: Group
  /** Одна строка: что значит характеристика. */
  hint: string
  /** Составная характеристика: из каких она складывается. */
  composite?: string[]
}

export interface Relation {
  a: string
  b: string
  /** -1 conflict: рост одной мешает другой; +1 synergy: рост одной помогает другой. */
  sign: -1 | 1
  weight: 1 | 2
  source: Source
  why: string
}

export const GROUPS: Record<Group, string> = {
  operational: 'Operational',
  data: 'Data',
  structural: 'Structural',
  process: 'Process',
  cross: 'Cross-cutting',
  economic: 'Economic',
}

export const CHARACTERISTICS: Characteristic[] = [
  { id: 'performance', name: 'Performance', group: 'operational', hint: 'Время ответа и пропускная способность.' },
  { id: 'scalability', name: 'Scalability', group: 'operational', hint: 'Держит рост пользователей и данных.' },
  { id: 'elasticity', name: 'Elasticity', group: 'operational', hint: 'Выдерживает резкие всплески нагрузки.' },
  { id: 'availability', name: 'Availability', group: 'operational', hint: 'Доля времени, когда система отвечает.' },
  { id: 'reliability', name: 'Reliability', group: 'operational', hint: 'Работает без ошибок долгое время.' },
  { id: 'fault-tolerance', name: 'Fault tolerance', group: 'operational', hint: 'Продолжает работать, когда часть упала.' },
  { id: 'recoverability', name: 'Recoverability', group: 'operational', hint: 'Быстро возвращается после сбоя.' },
  { id: 'consistency', name: 'Consistency', group: 'data', hint: 'Все читатели видят одни и те же данные.' },
  { id: 'maintainability', name: 'Maintainability', group: 'structural', hint: 'Изменения вносятся легко и без поломок.' },
  { id: 'testability', name: 'Testability', group: 'structural', hint: 'Части проверяются тестами по отдельности.' },
  { id: 'modularity', name: 'Modularity', group: 'structural', hint: 'Система разделена на независимые части.' },
  { id: 'extensibility', name: 'Extensibility', group: 'structural', hint: 'Новое добавляется без переписывания старого.' },
  { id: 'configurability', name: 'Configurability', group: 'structural', hint: 'Поведение меняется настройками, без кода.' },
  { id: 'interoperability', name: 'Interoperability', group: 'structural', hint: 'Работает вместе с чужими системами.' },
  { id: 'deployability', name: 'Deployability', group: 'process', hint: 'Выкладка частая, быстрая и безопасная.' },
  {
    id: 'agility',
    name: 'Agility',
    group: 'process',
    hint: 'Быстро отвечает на изменение требований.',
    composite: ['testability', 'deployability', 'modularity'],
  },
  { id: 'security', name: 'Security', group: 'cross', hint: 'Данные и система защищены от атак.' },
  { id: 'usability', name: 'Usability', group: 'cross', hint: 'Пользователю легко достичь цели.' },
  { id: 'simplicity', name: 'Simplicity', group: 'economic', hint: 'Систему легко понять целиком.' },
  { id: 'cost', name: 'Low cost', group: 'economic', hint: 'Дёшево построить и содержать.' },
]

export const RELATIONS: Relation[] = [
  // Книга: прямые компромиссы и составные характеристики
  { a: 'security', b: 'performance', sign: -1, weight: 2, source: 'book', why: 'Шифрование на лету, проверки доступа и лишние уровни косвенности добавляют работу каждому запросу.' },
  { a: 'agility', b: 'testability', sign: 1, weight: 2, source: 'book', why: 'Agility составная: без быстрых надёжных тестов изменение нельзя выпустить быстро.' },
  { a: 'agility', b: 'deployability', sign: 1, weight: 2, source: 'book', why: 'Agility составная: изменение, которое нельзя быстро выложить, не даёт скорости.' },
  { a: 'agility', b: 'modularity', sign: 1, weight: 2, source: 'book', why: 'Agility составная: изменение должно затрагивать одну часть, а не всю систему.' },
  { a: 'deployability', b: 'testability', sign: 1, weight: 1, source: 'book', why: 'Обе входят в time to market: выкладывать часто можно только то, что быстро проверено.' },
  { a: 'modularity', b: 'performance', sign: -1, weight: 1, source: 'book', why: 'Каждая граница добавляет вызов, а в распределённом стиле сетевой: в таблицах стилей microservices получают performance две звезды из пяти.' },
  { a: 'modularity', b: 'maintainability', sign: 1, weight: 2, source: 'book', why: 'Изменение остаётся внутри одного модуля, поэтому его легче понять и проверить.' },
  { a: 'modularity', b: 'testability', sign: 1, weight: 1, source: 'book', why: 'Модуль с явными границами тестируется отдельно, зависимости подменяются.' },
  { a: 'scalability', b: 'simplicity', sign: -1, weight: 2, source: 'book', why: 'Масштабирование требует распределения: в таблицах стилей у microservices scalability пять звёзд, simplicity одна.' },
  { a: 'scalability', b: 'cost', sign: -1, weight: 1, source: 'book', why: 'Больше экземпляров, балансировщики и распределённые данные стоят денег и людей.' },
  { a: 'elasticity', b: 'scalability', sign: 1, weight: 2, source: 'book', why: 'Elasticity это способность масштабироваться быстро и в обе стороны.' },
  { a: 'elasticity', b: 'cost', sign: -1, weight: 1, source: 'book', why: 'Стили с высокой elasticity (space-based) в таблицах книги самые дорогие.' },
  { a: 'elasticity', b: 'simplicity', sign: -1, weight: 1, source: 'book', why: 'Кэши в памяти, репликация данных и автоскейлинг усложняют систему.' },
  { a: 'fault-tolerance', b: 'availability', sign: 1, weight: 2, source: 'book', why: 'Обе входят в user satisfaction: если часть упала, а остальное работает, система доступна.' },
  { a: 'fault-tolerance', b: 'simplicity', sign: -1, weight: 1, source: 'book', why: 'Изоляция сбоев требует нескольких процессов, очередей и повторов.' },
  { a: 'availability', b: 'recoverability', sign: 1, weight: 1, source: 'book', why: 'Пример книги с расчётом цен фондов: система должна и быть доступной, и продолжать с места сбоя.' },
  { a: 'reliability', b: 'recoverability', sign: 1, weight: 1, source: 'book', why: 'Тот же пример: надёжность включает умение продолжить после падения, а не начинать заново.' },
  { a: 'simplicity', b: 'cost', sign: 1, weight: 2, source: 'book', why: 'В таблицах книги самые простые стили (layered, modular monolith) и самые дешёвые.' },
  { a: 'extensibility', b: 'simplicity', sign: -1, weight: 1, source: 'book', why: 'Точки расширения (microkernel, plug-ins) это дополнительная структура, которую надо понимать.' },
  { a: 'interoperability', b: 'extensibility', sign: 1, weight: 1, source: 'book', why: 'Обе вытекают из mergers and acquisitions: система должна принимать чужие части.' },
  // Открытые источники
  { a: 'consistency', b: 'availability', sign: -1, weight: 2, source: 'open', why: 'CAP: при разрыве сети узел либо отказывает в ответе (consistency), либо отвечает старыми данными (availability).' },
  { a: 'consistency', b: 'performance', sign: -1, weight: 1, source: 'open', why: 'PACELC: даже без разрыва сети строгая согласованность ждёт подтверждения от реплик.' },
  { a: 'consistency', b: 'scalability', sign: -1, weight: 1, source: 'open', why: 'Координация между узлами растёт с их числом и становится узким местом.' },
  { a: 'configurability', b: 'testability', sign: -1, weight: 1, source: 'open', why: 'Каждая настройка умножает число комбинаций, которые надо проверить.' },
  { a: 'configurability', b: 'simplicity', sign: -1, weight: 1, source: 'open', why: 'Поведение зависит от данных конфигурации, поэтому по коду его уже не прочитать.' },
  { a: 'security', b: 'usability', sign: -1, weight: 1, source: 'open', why: 'Второй фактор, короткие сессии и строгие пароли добавляют шаги пользователю.' },
  { a: 'security', b: 'interoperability', sign: -1, weight: 1, source: 'open', why: 'Каждый открытый для чужих систем интерфейс это ещё одна поверхность атаки.' },
  { a: 'maintainability', b: 'performance', sign: -1, weight: 1, source: 'open', why: 'Ручные оптимизации и кэши делают код менее прямым и добавляют инварианты.' },
  { a: 'availability', b: 'cost', sign: -1, weight: 1, source: 'open', why: 'Каждая девятка после 99% требует резервных копий, реплик и дежурств.' },
  { a: 'reliability', b: 'performance', sign: -1, weight: 1, source: 'open', why: 'Подтверждения записи, повторы и журналы делают каждую операцию дольше.' },
  { a: 'scalability', b: 'performance', sign: -1, weight: 1, source: 'open', why: 'Горизонтальное масштабирование поднимает пропускную способность, но добавляет сетевые переходы к одному запросу.' },
  { a: 'scalability', b: 'availability', sign: 1, weight: 1, source: 'open', why: 'Несколько экземпляров за балансировщиком переживают падение одного.' },
]

/** Приоритет характеристики: 0 не важна, 1 tertiary, 2 secondary, 3 primary. */
export type Level = 0 | 1 | 2 | 3
export type Levels = Record<string, Level>

export interface Effect {
  from: string
  to: string
  sign: -1 | 1
  /** sign * weight * уровень источника */
  amount: number
  why: string
  source: Source
}

export interface Evaluation {
  /** Суммарное давление на каждую характеристику от остальных. */
  pressure: Record<string, number>
  effects: Effect[]
  primaries: string[]
}

/** Считает, как выбранные приоритеты давят на остальные характеристики. Связи симметричны. */
export function evaluate(levels: Levels): Evaluation {
  const pressure: Record<string, number> = Object.fromEntries(CHARACTERISTICS.map((c) => [c.id, 0]))
  const effects: Effect[] = []
  for (const r of RELATIONS) {
    for (const [from, to] of [
      [r.a, r.b],
      [r.b, r.a],
    ]) {
      const level = levels[from] ?? 0
      if (level === 0) continue
      const amount = r.sign * r.weight * level
      pressure[to] += amount
      effects.push({ from, to, sign: r.sign, amount, why: r.why, source: r.source })
    }
  }
  effects.sort((x, y) => Math.abs(y.amount) - Math.abs(x.amount))
  const primaries = CHARACTERISTICS.filter((c) => levels[c.id] === 3).map((c) => c.id)
  return { pressure, effects, primaries }
}

/** Все связи одной характеристики: для режима «изучить узел» без ползунков. */
export function relationsOf(id: string): Relation[] {
  return RELATIONS.filter((r) => r.a === id || r.b === id)
}

export interface Preset {
  id: string
  label: string
  kind: 'concern' | 'domain'
  note: string
  levels: Partial<Levels>
}

/** Бизнес-требования из таблицы перевода в книге и примеры доменов. */
export const PRESETS: Preset[] = [
  {
    id: 'time-to-market',
    label: 'Time to market',
    kind: 'concern',
    note: 'Книга: agility, testability, deployability. Agility сама составная, поэтому одна agility без двух других не работает.',
    levels: { agility: 3, testability: 3, deployability: 3 },
  },
  {
    id: 'mergers',
    label: 'Mergers and acquisitions',
    kind: 'concern',
    note: 'Книга: interoperability, scalability, adaptability, extensibility. Adaptability здесь сведена к extensibility.',
    levels: { interoperability: 3, scalability: 2, extensibility: 3 },
  },
  {
    id: 'user-satisfaction',
    label: 'User satisfaction',
    kind: 'concern',
    note: 'Книга называет семь характеристик. Это больше трёх primary: попросите заказчика выбрать три главные.',
    levels: { performance: 3, availability: 3, 'fault-tolerance': 3, testability: 2, deployability: 2, agility: 2, security: 3 },
  },
  {
    id: 'competitive-advantage',
    label: 'Competitive advantage',
    kind: 'concern',
    note: 'Книга: agility, testability, deployability, scalability, availability, fault tolerance.',
    levels: { agility: 3, testability: 2, deployability: 2, scalability: 3, availability: 2, 'fault-tolerance': 2 },
  },
  {
    id: 'time-and-budget',
    label: 'Time and budget',
    kind: 'concern',
    note: 'Книга: simplicity и feasibility. Feasibility здесь это low cost.',
    levels: { simplicity: 3, cost: 3 },
  },
  {
    id: 'tickets',
    label: 'Продажа билетов',
    kind: 'domain',
    note: 'Одно место нельзя продать дважды: consistency важнее availability.',
    levels: { consistency: 3, performance: 2, elasticity: 3 },
  },
  {
    id: 'social',
    label: 'Лента соцсети',
    kind: 'domain',
    note: 'Старая аватарка пару минут никому не вредит: availability и scalability важнее consistency.',
    levels: { availability: 3, scalability: 3, performance: 2 },
  },
  {
    id: 'medical',
    label: 'Медицинские данные',
    kind: 'domain',
    note: 'Неявное знание домена: security обязательна, даже если её нет в требованиях.',
    levels: { security: 3, reliability: 3, consistency: 2 },
  },
]
