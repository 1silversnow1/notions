#!/usr/bin/env node
/**
 * Создаёт заготовку конспекта из шаблона.
 *
 *   npm run new -- frontend/client-cache/rtk-query --title "RTK Query" --template library
 *   npm run new -- backend/nginx --title NGINX --template concept --lang ru,uk,en
 *
 * Аргументы:
 *   путь          путь страницы без языка (папки создаются сами)
 *   --title       заголовок (по умолчанию из последнего сегмента пути)
 *   --template    library (по умолчанию), concept или cheatsheet, файлы лежат в templates/
 *   --lang        языки через запятую (по умолчанию ru)
 *   --icon        эмодзи для меню
 *
 * Если у страницы появятся дочерние, перенесите файл в папку страницы и назовите index.mdx.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const args = process.argv.slice(2)
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args[i + 1] : fallback
}

const path = args.find((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'))
if (!path) {
  console.error('Укажите путь страницы: npm run new -- frontend/redux/redux-toolkit --title "Redux Toolkit"')
  process.exit(1)
}

const template = flag('template', 'library')
const templateFile = join('templates', `${template}.mdx`)
if (!existsSync(templateFile)) {
  console.error(`Нет шаблона ${templateFile}. Доступны: library, concept, cheatsheet.`)
  process.exit(1)
}

const last = path.split('/').pop()
const title = flag('title', last.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase()))
const icon = flag('icon', '📄')
const langs = flag('lang', 'ru').split(',')

for (const lang of langs) {
  const file = join('src/content/notes', lang, `${path}.mdx`)
  if (existsSync(file)) {
    console.warn(`Пропускаю, файл уже есть: ${file}`)
    continue
  }
  mkdirSync(dirname(file), { recursive: true })
  const body = readFileSync(templateFile, 'utf8')
    .replaceAll('{{title}}', title)
    .replaceAll('{{icon}}', icon)
  writeFileSync(file, body)
  console.log(`Создан ${file}`)
}
