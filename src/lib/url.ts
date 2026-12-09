import type { Locale } from '../i18n/config'

const base = import.meta.env.BASE_URL.replace(/\/$/, '')

/** Путь с учётом base (нужен при публикации на GitHub Pages в подпапку). */
export const withBase = (path: string) => `${base}${path.startsWith('/') ? path : `/${path}`}`

/** Адрес страницы конспекта: /ru/frontend/redux/. Пустой slug даёт главную языка. */
export const noteUrl = (locale: Locale, slug = '') =>
  withBase(`/${locale}/${slug ? `${slug.replace(/^\/+|\/+$/g, '')}/` : ''}`)

/** Язык из адреса текущей страницы. */
export const localeFromPath = (pathname: string, fallback: Locale): Locale => {
  const first = pathname.replace(base, '').split('/').filter(Boolean)[0]
  return first === 'ru' || first === 'uk' || first === 'en' ? first : fallback
}
