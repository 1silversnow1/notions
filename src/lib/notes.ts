import { getCollection, type CollectionEntry } from 'astro:content'
import { isLocale, locales, type Locale } from '../i18n/config'

export type NoteEntry = CollectionEntry<'notes'>

/**
 * Узел дерева конспектов. Дерево строится из структуры папок:
 *
 *   src/content/notes/ru/frontend/index.mdx              группа «Frontend»
 *   src/content/notes/ru/frontend/redux/index.mdx        страница «Redux», у неё есть дочерние
 *   src/content/notes/ru/frontend/redux/redux-toolkit.mdx   вложенная страница
 *
 * Папка без index.mdx становится узлом без собственной страницы (title берётся из имени папки).
 */
export interface NoteNode {
  locale: Locale
  /** Путь без языка: «frontend/redux/redux-toolkit». Пустая строка для корня. */
  slug: string
  segments: string[]
  title: string
  icon?: string
  order: number
  status: 'stub' | 'draft' | 'done'
  description?: string
  entry?: NoteEntry
  children: NoteNode[]
  parent?: NoteNode
  /** Верхняя группа, к которой относится узел. */
  group?: NoteNode
}

const stripIndex = (id: string) => id.replace(/\/index$/, '')

let cache: Promise<Record<Locale, NoteNode>> | undefined

const humanize = (segment: string) =>
  segment.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase())

async function build(): Promise<Record<Locale, NoteNode>> {
  const entries = await getCollection('notes')
  const roots = {} as Record<Locale, NoteNode>

  for (const locale of locales) {
    roots[locale] = {
      locale, slug: '', segments: [], title: '', order: 0, status: 'done', children: [],
    }
  }

  for (const entry of entries) {
    const segments = stripIndex(entry.id).split('/')
    const locale = segments.shift()
    if (!isLocale(locale) || segments.length === 0) continue

    let node = roots[locale]
    segments.forEach((segment, i) => {
      let child = node.children.find((c) => c.segments.at(-1) === segment)
      if (!child) {
        child = {
          locale,
          slug: segments.slice(0, i + 1).join('/'),
          segments: segments.slice(0, i + 1),
          title: humanize(segment),
          order: 100,
          status: 'stub',
          children: [],
          parent: node.slug ? node : undefined,
        }
        node.children.push(child)
      }
      node = child
    })

    node.entry = entry
    node.title = entry.data.title
    node.icon = entry.data.icon
    node.order = entry.data.order
    node.status = entry.data.status
    node.description = entry.data.description
  }

  const finish = (node: NoteNode, group?: NoteNode) => {
    node.children.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))
    for (const child of node.children) {
      child.group = group ?? child
      finish(child, child.group)
    }
  }
  for (const locale of locales) finish(roots[locale])

  return roots
}

const trees = () => (cache ??= build())

/** Верхние группы выбранного языка в порядке меню. */
export async function getGroups(locale: Locale): Promise<NoteNode[]> {
  return (await trees())[locale].children
}

/** Все узлы выбранного языка плоским списком (для маршрутов и поиска ссылок). */
export async function getAllNodes(locale: Locale): Promise<NoteNode[]> {
  const out: NoteNode[] = []
  const walk = (nodes: NoteNode[]) => nodes.forEach((n) => { out.push(n); walk(n.children) })
  walk(await getGroups(locale))
  return out
}

export async function findNode(locale: Locale, slug: string): Promise<NoteNode | undefined> {
  const clean = slug.replace(/^\/+|\/+$/g, '')
  return (await getAllNodes(locale)).find((n) => n.slug === clean)
}

/** Языки, на которых у страницы есть собственный файл. Нужны переключателю языка. */
export async function localesOf(slug: string): Promise<Locale[]> {
  const found: Locale[] = []
  for (const locale of locales) {
    const node = await findNode(locale, slug)
    if (node?.entry) found.push(locale)
  }
  return found
}

/** Языки, на которых у страницы есть настоящий текст (не заглушка). Нужны сообщению «страница не переведена». */
export async function contentLocalesOf(slug: string): Promise<Locale[]> {
  const found: Locale[] = []
  for (const locale of locales) {
    const node = await findNode(locale, slug)
    if (node?.entry?.body?.trim()) found.push(locale)
  }
  return found
}

/** Цепочка от группы до узла для хлебных крошек. */
export const trail = (node: NoteNode): NoteNode[] => {
  const chain: NoteNode[] = []
  for (let cur: NoteNode | undefined = node; cur; cur = cur.parent) chain.unshift(cur)
  return chain
}
