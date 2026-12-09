#!/usr/bin/env node
/**
 * Проверка, что в публичный репозиторий не попало ничего из рабочего проекта:
 * названий продукта и компании, внутренних адресов, номеров тикетов, путей на машине, ключей.
 *
 *   node scripts/leakcheck.mjs --staged     файлы в индексе (pre-commit)
 *   node scripts/leakcheck.mjs --all        все файлы под git и ещё не добавленные, кроме игнорируемых (pre-push, CI)
 *   node scripts/leakcheck.mjs a.mdx b.mdx  указанные файлы
 *
 * Откуда берутся правила:
 *   .leakcheck.json         общие правила, лежат в репозитории (форматы, а не имена)
 *   .leakcheck.local.json   личные слова и регулярки, в .gitignore (сами названия в репозиторий не попадают)
 *   LEAKCHECK_TERMS         те же слова через запятую, для CI (секрет репозитория)
 *
 * Конкретные названия проекта нельзя класть в .leakcheck.json: он публичный и сам был бы утечкой.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { extname } from 'node:path'

const readJson = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {})
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const shared = readJson('.leakcheck.json')
const local = readJson('.leakcheck.local.json')
const envTerms = (process.env.LEAKCHECK_TERMS ?? '').split(',').map((s) => s.trim()).filter(Boolean)

const terms = [...(local.terms ?? []), ...envTerms]
const rules = [
  ...(shared.patterns ?? []).map((p) => ({ name: p.name, re: new RegExp(p.regex, p.flags ?? 'g'), allow: p.allow })),
  ...(local.patterns ?? []).map((p) => ({ name: `local: ${p.name}`, re: new RegExp(p.regex, p.flags ?? 'gi') })),
  ...terms.map((term) => ({
    name: 'запрещённое слово из личного списка',
    // Слово целиком, без учёта регистра. Дефисы и точки внутри слова допустимы.
    re: new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(term)}(?![\\p{L}\\p{N}])`, 'giu'),
  })),
]

const skipFiles = new Set(shared.skipFiles ?? [])
const skipExt = new Set(shared.skipExtensions ?? ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.woff', '.woff2', '.pdf'])

const git = (args) => execFileSync('git', args, { encoding: 'utf8' }).split('\n').filter(Boolean)

const argv = process.argv.slice(2)
let files
if (argv.includes('--staged')) files = git(['diff', '--cached', '--name-only', '--diff-filter=ACMR'])
else if (argv.includes('--all') || argv.length === 0) files = git(['ls-files', '--cached', '--others', '--exclude-standard'])
else files = argv

files = files.filter((f) => !skipFiles.has(f) && !skipExt.has(extname(f).toLowerCase()) && existsSync(f) && statSync(f).isFile())

if (terms.length === 0) {
  console.warn(
    'leakcheck: личный список слов пуст (нет .leakcheck.local.json и переменной LEAKCHECK_TERMS). ' +
      'Проверяются только общие правила, названия проекта не ловятся.',
  )
}

let problems = 0
for (const file of files) {
  const text = readFileSync(file, 'utf8')
  const lines = text.split('\n')
  for (const rule of rules) {
    for (let i = 0; i < lines.length; i++) {
      rule.re.lastIndex = 0
      for (const m of lines[i].matchAll(rule.re)) {
        if (rule.allow?.some((a) => new RegExp(a).test(m[0]))) continue
        problems++
        // Само найденное слово не печатаем целиком, чтобы лог CI не стал утечкой
        const shown = terms.length && rule.name.startsWith('запрещённое') ? `${m[0].slice(0, 2)}…` : m[0]
        console.error(`${file}:${i + 1}  ${rule.name}  «${shown}»`)
      }
    }
  }
}

if (problems > 0) {
  console.error(`\nleakcheck: найдено совпадений: ${problems}. Конспекты описывают технологии, а не рабочий проект.`)
  console.error('Перепишите пример на нейтральных данных (todo, posts, users) и повторите коммит.')
  process.exit(1)
}
console.log(`leakcheck: проверено файлов: ${files.length}, совпадений нет.`)
