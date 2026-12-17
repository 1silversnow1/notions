/**
 * Оживляет компонент Files: строит дерево файлов из путей, по клику показывает
 * объяснение типа файла, описание файла и его код.
 */
interface Node { name: string; children: Map<string, Node>; file?: HTMLElement }

function buildTree(files: HTMLElement[]): Node {
  const root: Node = { name: '', children: new Map() }
  for (const file of files) {
    let node = root
    for (const part of (file.dataset.path ?? '').split('/')) {
      if (!node.children.has(part)) node.children.set(part, { name: part, children: new Map() })
      node = node.children.get(part)!
    }
    node.file = file
  }
  return root
}

function renderTree(node: Node, onPick: (el: HTMLElement) => void): HTMLUListElement {
  const ul = document.createElement('ul')
  for (const child of node.children.values()) {
    const li = document.createElement('li')
    if (child.file) {
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.className = 'files__item'
      btn.textContent = child.name
      btn.dataset.path = child.file.dataset.path
      if (child.file.dataset.side) btn.dataset.side = child.file.dataset.side
      btn.addEventListener('click', () => onPick(child.file!))
      li.append(btn)
    } else {
      const label = document.createElement('span')
      label.className = 'files__folder'
      label.textContent = `${child.name}/`
      li.append(label, renderTree(child, onPick))
    }
    ul.append(li)
  }
  return ul
}

function initFiles(root: HTMLElement) {
  const files = [...root.querySelectorAll<HTMLElement>('.files__file')]
  const kinds = [...root.querySelectorAll<HTMLElement>('.files__kind')]
  if (!files.length) return

  const view = document.createElement('div')
  view.className = 'files__view'
  const tree = document.createElement('nav')
  tree.className = 'files__tree'
  tree.setAttribute('aria-label', root.dataset.labelTree ?? 'Files')
  const body = document.createElement('div')
  body.className = 'files__body'

  const kindHead = (el: HTMLElement) => {
    const h = document.createElement('div')
    h.className = 'files__label'
    h.textContent = `${root.dataset.labelKind}: ${el.dataset.title}`
    el.prepend(h)
  }
  const fileHead = (el: HTMLElement) => {
    const h = document.createElement('div')
    h.className = 'files__label'
    h.textContent = `${root.dataset.labelThis}: ${el.dataset.path}`
    el.prepend(h)
  }
  kinds.forEach(kindHead)
  files.forEach(fileHead)

  const pick = (file: HTMLElement) => {
    files.forEach((f) => { f.hidden = f !== file })
    kinds.forEach((k) => { k.hidden = k.dataset.kindName !== file.dataset.kind })
    tree.querySelectorAll<HTMLElement>('.files__item').forEach((b) => {
      if (b.dataset.path === file.dataset.path) b.setAttribute('aria-current', 'true')
      else b.removeAttribute('aria-current')
    })
  }

  tree.append(renderTree(buildTree(files), pick))
  tree.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    const items = [...tree.querySelectorAll<HTMLButtonElement>('.files__item')]
    const i = items.indexOf(document.activeElement as HTMLButtonElement)
    const next = items[i + (event.key === 'ArrowDown' ? 1 : -1)]
    if (!next) return
    event.preventDefault()
    next.focus()
    next.click()
  })

  view.append(...kinds, ...files)
  body.append(tree, view)
  root.append(body)
  root.dataset.enhanced = ''
  pick(files[0])
}

export function initFilesBlocks() {
  document.querySelectorAll<HTMLElement>('[data-files]').forEach(initFiles)
}
