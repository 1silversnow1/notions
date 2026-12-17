/**
 * Чистые функции для схем модульности: метрики Роберта Мартина (instability, abstractness, distance)
 * и треугольник напряжения принципов cohesion компонентов (REP, CCP, CRP).
 */

export interface MainSequenceInput {
  /** Afferent coupling: сколько внешних модулей зависят от этого (входящие стрелки). */
  ca: number
  /** Efferent coupling: от скольких внешних модулей зависит этот (исходящие стрелки). */
  ce: number
  /** Абстрактных элементов: интерфейсов и абстрактных классов. */
  na: number
  /** Всего элементов в модуле. */
  nc: number
}

export type Zone = 'main' | 'pain' | 'useless' | 'isolated'

export interface MainSequenceResult {
  /** I = Ce / (Ca + Ce): 0 стабильный, 1 нестабильный. */
  instability: number
  /** A = Na / Nc: 0 конкретный, 1 абстрактный. */
  abstractness: number
  /** D = |A + I − 1|: расстояние до main sequence. */
  distance: number
  zone: Zone
}

const round = (n: number) => Math.round(n * 100) / 100

export function mainSequence({ ca, ce, na, nc }: MainSequenceInput): MainSequenceResult {
  const total = Math.max(1, nc)
  const abstractness = round(Math.min(na, total) / total)
  // Модуль без связей ни с кем: instability не определена, считаем его изолированным
  if (ca + ce === 0) return { instability: 0, abstractness, distance: round(Math.abs(abstractness - 1)), zone: 'isolated' }
  const instability = round(ce / (ca + ce))
  const distance = round(Math.abs(abstractness + instability - 1))
  let zone: Zone = 'main'
  if (distance > 0.4) zone = abstractness + instability < 1 ? 'pain' : 'useless'
  return { instability, abstractness, distance, zone }
}

export type Principle = 'REP' | 'CCP' | 'CRP'

/** Цена отказа от принципа: подпись ребра треугольника напротив вершины. */
export const ABANDON_COST: Record<Principle, string> = {
  REP: 'Hard to reuse',
  CCP: 'Too many components change',
  CRP: 'Too many unneeded releases',
}

/** Какие проблемы появляются, если выбран этот набор принципов. */
export function tension(kept: Principle[]): { lost: Principle[]; costs: string[] } {
  const all: Principle[] = ['REP', 'CCP', 'CRP']
  const lost = all.filter((p) => !kept.includes(p))
  return { lost, costs: lost.map((p) => ABANDON_COST[p]) }
}
