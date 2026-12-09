/**
 * Тонкая обёртка над Pagefind. Весь остальной код сайта работает только с интерфейсом SearchApi,
 * поэтому поисковый движок можно заменить, переписав этот один файл.
 *
 * Индекс строится после сборки (npm run build запускает pagefind) по готовому HTML.
 * Что индексируется, решает разметка страниц: data-pagefind-body, data-pagefind-filter.
 */
export interface SearchHit {
  url: string
  title: string
  group?: string
  excerpt: string
}

export interface SearchApi {
  /** Названия групп для фильтра с количеством страниц. */
  groups(): Promise<Record<string, number>>
  search(query: string, group?: string): Promise<SearchHit[]>
}

interface PagefindResultData {
  url: string
  excerpt: string
  meta: { title?: string; group?: string }
}

interface PagefindModule {
  init(): Promise<void>
  filters(): Promise<Record<string, Record<string, number>>>
  search(
    query: string,
    options?: { filters?: Record<string, string> },
  ): Promise<{ results: { data(): Promise<PagefindResultData> }[] }>
}

const MAX_HITS = 12

/** Подключает индекс. Вернёт null, если индекса нет (например, в dev до первой сборки). */
export async function loadSearch(base: string): Promise<SearchApi | null> {
  let pf: PagefindModule
  try {
    pf = (await import(/* @vite-ignore */ `${base}/pagefind/pagefind.js`)) as PagefindModule
    await pf.init()
  } catch {
    return null
  }

  return {
    async groups() {
      const all = await pf.filters()
      return all.group ?? {}
    },
    async search(query, group) {
      const { results } = await pf.search(query, group ? { filters: { group } } : undefined)
      const data = await Promise.all(results.slice(0, MAX_HITS).map((r) => r.data()))
      return data.map((d) => ({
        url: d.url,
        title: d.meta.title ?? d.url,
        group: d.meta.group,
        excerpt: d.excerpt,
      }))
    },
  }
}
