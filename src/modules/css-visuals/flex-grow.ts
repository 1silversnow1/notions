/**
 * Раскладка flex-элементов вдоль главной оси по формулам спецификации (упрощённо):
 * без min-content, без gap и без max-width. Элемент не может стать уже 0.
 */
export interface FlexItem {
  /** Базовый размер: flex-basis, а при auto это width. */
  basis: number
  grow: number
  shrink: number
}

export interface FlexResult {
  /** Итоговые размеры элементов. */
  sizes: number[]
  /** Свободное место до раздачи: контейнер минус сумма базовых размеров (отрицательное значит нехватку). */
  free: number
  /** Сколько каждый элемент получил (положительное) или отдал (отрицательное). */
  delta: number[]
  mode: 'grow' | 'shrink' | 'none'
}

export function resolveFlex(items: FlexItem[], container: number): FlexResult {
  const sumBasis = items.reduce((s, i) => s + i.basis, 0)
  const free = container - sumBasis
  let delta = items.map(() => 0)
  let mode: FlexResult['mode'] = 'none'

  if (free > 0) {
    const sumGrow = items.reduce((s, i) => s + i.grow, 0)
    if (sumGrow > 0) {
      mode = 'grow'
      // Если сумма flex-grow меньше 1, раздаётся только её доля от свободного места.
      const share = sumGrow < 1 ? free * sumGrow : free
      delta = items.map((i) => (share * i.grow) / sumGrow)
    }
  } else if (free < 0) {
    // Сжатие взвешено по flex-shrink, умноженному на базовый размер.
    const weights = items.map((i) => i.shrink * i.basis)
    const sumW = weights.reduce((s, w) => s + w, 0)
    if (sumW > 0) {
      mode = 'shrink'
      delta = weights.map((w) => (free * w) / sumW)
    }
  }

  const sizes = items.map((i, n) => Math.max(0, i.basis + delta[n]))
  return { sizes, free, delta, mode }
}
