import { groupDemos, mountPlayground } from '../engine/playground'
import { gridDemos } from './demos'
import { gridDomain } from './domain'

const groups = groupDemos(gridDemos)

/** Запускает песочницу Grid в корневом элементе. Стартовое демо берётся из `data-demo`. */
export function mountGridPlayground(root: HTMLElement): void {
  mountPlayground(root, gridDomain, groups, root.dataset.demo)
}
