export const locales = ['ru', 'uk', 'en'] as const
export type Locale = (typeof locales)[number]
export const defaultLocale: Locale = 'ru'

/** Название языка на нём самом: показывается в переключателе. */
export const localeNames: Record<Locale, string> = {
  ru: 'Русский',
  uk: 'Українська',
  en: 'English',
}

export const isLocale = (value: string | undefined): value is Locale =>
  !!value && (locales as readonly string[]).includes(value)
