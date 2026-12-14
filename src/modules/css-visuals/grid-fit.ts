/**
 * Колонки grid-template-columns: repeat(auto-fill | auto-fit, minmax(min, 1fr)) по формулам спецификации.
 */
export interface FitInput {
  container: number
  min: number
  gap: number
  items: number
}

export interface FitResult {
  /** Сколько колонок помещается в контейнер: столько повторений даёт repeat(). */
  columns: number
  /** Ширина каждого трека и список ширин колонок для каждого режима. */
  fill: { tracks: number[] }
  fit: { tracks: number[] }
  /** Сколько колонок остаётся пустыми (у auto-fill это пустые треки, у auto-fit они схлопнуты). */
  empty: number
  rows: number
}

function track(container: number, gap: number, n: number): number {
  return (container - gap * (n - 1)) / n
}

export function resolveFit({ container, min, gap, items }: FitInput): FitResult {
  // Столько треков с минимумом min и промежутками gap помещается в container.
  const columns = Math.max(1, Math.floor((container + gap) / (min + gap)))
  const used = Math.min(items, columns)
  const empty = columns - used
  const rows = Math.max(1, Math.ceil(items / columns))
  // auto-fill: все колонки остаются, 1fr делит ширину между всеми.
  const fillW = track(container, gap, columns)
  // auto-fit: пустые колонки схлопываются до 0 вместе со своими промежутками.
  const fitW = track(container, gap, used)
  return {
    columns,
    fill: { tracks: Array.from({ length: columns }, () => fillW) },
    fit: { tracks: Array.from({ length: used }, () => fitW) },
    empty,
    rows,
  }
}
