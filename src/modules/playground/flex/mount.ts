import { groupDemos, mountPlayground } from '../engine/playground'
import { flexDemos } from './demos'
import { flexDomain } from './domain'

const groups = groupDemos(flexDemos)

/** Запускает песочницу Flex в корневом элементе. Стартовое демо берётся из `data-demo`. */
export function mountFlexPlayground(root: HTMLElement): void {
  mountPlayground(root, flexDomain, groups, root.dataset.demo)
}
