/**
 * Клиентское поведение оболочки и компонентов. Всё на делегировании событий:
 * разметка рендерится на сервере, скрипт только оживляет её.
 */
import { initFlows } from './flow'
import { initFilesBlocks } from './files'

const root = document.documentElement

/* ---------- Тема: light, dark или системная ---------- */
const THEME_KEY = 'theme'
const systemDark = () => matchMedia('(prefers-color-scheme: dark)').matches

function currentTheme(): 'light' | 'dark' {
  return (root.dataset.theme as 'light' | 'dark' | undefined) ?? (systemDark() ? 'dark' : 'light')
}

function toggleTheme() {
  const next = currentTheme() === 'dark' ? 'light' : 'dark'
  root.dataset.theme = next
  try { localStorage.setItem(THEME_KEY, next) } catch { /* приватный режим */ }
}

/* ---------- Боковая панель на телефоне ---------- */
const shell = () => document.querySelector<HTMLElement>('.shell')

function setSidebar(open: boolean) {
  const el = shell()
  if (!el) return
  if (open) el.dataset.sidebar = 'open'
  else delete el.dataset.sidebar
}

/* ---------- Копирование кода ---------- */
async function copyCode(button: HTMLElement) {
  const code = button.closest('.code')?.querySelector('code')
  if (!code) return
  try {
    await navigator.clipboard.writeText(code.textContent ?? '')
    button.dataset.copied = ''
    button.textContent = button.dataset.done ?? '✓'
    setTimeout(() => {
      delete button.dataset.copied
      button.textContent = button.dataset.label ?? 'Copy'
    }, 1500)
  } catch { /* нет доступа к буферу: ничего не делаем */ }
}

/* ---------- Развернуть и свернуть все тоглы ---------- */
function toggleAll(button: HTMLElement) {
  const group = button.closest('.toggles')
  if (!group) return
  const items = [...group.querySelectorAll<HTMLDetailsElement>('details.toggle')]
  const expand = items.some((d) => !d.open)
  items.forEach((d) => { d.open = expand })
  button.textContent = expand ? button.dataset.collapse ?? '' : button.dataset.expand ?? ''
}

/* ---------- Дерево в боковой панели ---------- */
function toggleTreeItem(button: HTMLElement) {
  const item = button.closest<HTMLElement>('.tree__item')
  if (!item) return
  const collapsed = item.hasAttribute('data-collapsed')
  if (collapsed) item.removeAttribute('data-collapsed')
  else item.setAttribute('data-collapsed', '')
  button.setAttribute('aria-expanded', String(collapsed))
}

document.addEventListener('click', (event) => {
  const target = event.target as HTMLElement
  const hit = (selector: string) => target.closest<HTMLElement>(selector)

  if (hit('[data-theme-toggle]')) return toggleTheme()
  if (hit('[data-sidebar-toggle]')) return setSidebar(true)
  if (hit('.shell__backdrop')) return setSidebar(false)
  const copy = hit('[data-copy]')
  if (copy) return void copyCode(copy)
  const all = hit('[data-toggles-all]')
  if (all) return toggleAll(all)
  const tree = hit('[data-tree-toggle]')
  if (tree) return toggleTreeItem(tree)
  if (hit('.sidebar a')) setSidebar(false)
})

/* ---------- Вкладки ---------- */
function initTabs() {
  document.querySelectorAll<HTMLElement>('[data-tabs]').forEach((tabs) => {
    const panels = [...tabs.querySelectorAll<HTMLElement>(':scope > .tab')]
    if (panels.length === 0) return
    const list = document.createElement('div')
    list.className = 'tabs__list'
    list.setAttribute('role', 'tablist')

    const select = (index: number) => {
      panels.forEach((p, i) => { p.hidden = i !== index })
      list.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-selected', String(i === index)))
    }

    panels.forEach((panel, i) => {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'tabs__tab'
      button.setAttribute('role', 'tab')
      button.textContent = panel.dataset.tab ?? `${i + 1}`
      button.addEventListener('click', () => select(i))
      list.append(button)
    })
    tabs.prepend(list)
    select(0)
  })
}

/* ---------- Оглавление: подсветка текущего заголовка ---------- */
function initTocSpy() {
  const links = [...document.querySelectorAll<HTMLAnchorElement>('.toc__link')]
  if (links.length === 0) return
  const byId = new Map(links.map((a) => [decodeURIComponent(a.hash.slice(1)), a]))
  const headings = [...byId.keys()].map((id) => document.getElementById(id)).filter((h): h is HTMLElement => !!h)

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
      if (!visible) return
      links.forEach((a) => a.removeAttribute('aria-current'))
      byId.get(visible.target.id)?.setAttribute('aria-current', 'true')
    },
    { rootMargin: '-72px 0px -70% 0px' },
  )
  headings.forEach((h) => observer.observe(h))
}

initTabs()
initTocSpy()
initFlows()
initFilesBlocks()
