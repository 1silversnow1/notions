import { visit } from 'unist-util-visit'

/**
 * Превращает fenced code block в компонент <Code>, чтобы в MDX писать обычные fences:
 *
 *   ```ts title="app/store.ts" role="a" mark="3,5-7" cap="Подпись над блоком"
 *   ...
 *   ```
 *
 * Поддерживаемые ключи: title, role (a-f), mark, cap.
 */
const parseMeta = (meta = '') => {
  const attrs = {}
  for (const m of meta.matchAll(/(\w+)=(?:"([^"]*)"|(\S+))/g)) attrs[m[1]] = m[2] ?? m[3]
  return attrs
}

const attr = (name, value) => ({ type: 'mdxJsxAttribute', name, value })

export function remarkCodeBlocks() {
  return (tree) => {
    visit(tree, 'code', (node, index, parent) => {
      if (!parent || index === undefined) return
      const meta = parseMeta(node.meta ?? '')
      const attributes = [attr('code', node.value), attr('lang', node.lang ?? 'text')]
      for (const key of ['title', 'role', 'mark', 'cap']) {
        if (meta[key] !== undefined) attributes.push(attr(key, meta[key]))
      }
      parent.children[index] = {
        type: 'mdxJsxFlowElement',
        name: 'Code',
        attributes,
        children: [],
      }
    })
  }
}
