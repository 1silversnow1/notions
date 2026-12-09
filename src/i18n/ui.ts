import type { Locale } from './config'

/**
 * Строки интерфейса. Содержимое конспектов в них не входит: оно лежит в src/content/notes/<язык>/.
 * Новый язык добавляется в config.ts и сюда.
 */
export const ui = {
  ru: {
    'site.title': 'Конспекты',
    'site.lead': 'Технические конспекты по фронтенду, бэкенду и инженерным практикам: код, схемы и справочники по API.',
    'home.groups': 'Разделы',
    'search.open': 'Поиск',
    'search.placeholder': 'Поиск по конспектам, группам и тексту',
    'search.empty': 'Ничего не найдено',
    'search.hint': 'Начните вводить запрос',
    'search.loading': 'Загружаю индекс…',
    'search.unavailable': 'Индекс поиска не собран. Выполните npm run search:dev.',
    'search.all': 'Все группы',
    'toc.title': 'На этой странице',
    'children.title': 'Вложенные страницы',
    'page.stub': 'Страница пока пустая.',
    'theme.toggle': 'Сменить тему',
    'menu.open': 'Открыть меню',
    'code.copy': 'Копировать',
    'code.copied': 'Скопировано',
    'toggles.expand': 'Развернуть все',
    'toggles.collapse': 'Свернуть все',
    'flow.step': 'Шаг',
    'flow.of': 'из',
    'flow.prev': 'Назад',
    'flow.next': 'Дальше',
    'link.missing': 'Страница не найдена',
  },
  uk: {
    'site.title': 'Конспекти',
    'site.lead': 'Технічні конспекти з фронтенду, бекенду та інженерних практик: код, схеми й довідники з API.',
    'home.groups': 'Розділи',
    'search.open': 'Пошук',
    'search.placeholder': 'Пошук за конспектами, групами та текстом',
    'search.empty': 'Нічого не знайдено',
    'search.hint': 'Почніть вводити запит',
    'search.loading': 'Завантажую індекс…',
    'search.unavailable': 'Індекс пошуку не зібрано. Виконайте npm run search:dev.',
    'search.all': 'Усі групи',
    'toc.title': 'На цій сторінці',
    'children.title': 'Вкладені сторінки',
    'page.stub': 'Сторінка поки порожня.',
    'theme.toggle': 'Змінити тему',
    'menu.open': 'Відкрити меню',
    'code.copy': 'Копіювати',
    'code.copied': 'Скопійовано',
    'toggles.expand': 'Розгорнути все',
    'toggles.collapse': 'Згорнути все',
    'flow.step': 'Крок',
    'flow.of': 'з',
    'flow.prev': 'Назад',
    'flow.next': 'Далі',
    'link.missing': 'Сторінку не знайдено',
  },
  en: {
    'site.title': 'Notes',
    'site.lead': 'Technical notes on frontend, backend and engineering practices: code, diagrams and API references.',
    'home.groups': 'Sections',
    'search.open': 'Search',
    'search.placeholder': 'Search notes, groups and content',
    'search.empty': 'Nothing found',
    'search.hint': 'Start typing to search',
    'search.loading': 'Loading the index…',
    'search.unavailable': 'The search index is not built. Run npm run search:dev.',
    'search.all': 'All groups',
    'toc.title': 'On this page',
    'children.title': 'Nested pages',
    'page.stub': 'This page is empty for now.',
    'theme.toggle': 'Toggle theme',
    'menu.open': 'Open menu',
    'code.copy': 'Copy',
    'code.copied': 'Copied',
    'toggles.expand': 'Expand all',
    'toggles.collapse': 'Collapse all',
    'flow.step': 'Step',
    'flow.of': 'of',
    'flow.prev': 'Back',
    'flow.next': 'Next',
    'link.missing': 'Page not found',
  },
} as const satisfies Record<Locale, Record<string, string>>

export type UiKey = keyof (typeof ui)['ru']

export const t = (locale: Locale, key: UiKey): string => ui[locale][key]

/** Все строки для клиентских скриптов: попадают на страницу одним JSON. */
export const clientStrings = (locale: Locale) => ui[locale]
