import type { Style } from './types'

/** `gap` одним значением, если строки и колонки равны, иначе `row-gap` и `column-gap`. */
export const gapStyle = (r: number, c: number): Style => (r === c ? { gap: `${r}px` } : { 'row-gap': `${r}px`, 'column-gap': `${c}px` })

/** Число как значение стиля: ноль и пустое считаются «не задано». */
export const num = (v: unknown): string => (v === 0 || v === '' || v == null ? '' : String(v))
