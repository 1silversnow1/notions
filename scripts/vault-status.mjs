#!/usr/bin/env node
/**
 * Сверка копии конспектов в Obsidian vault с проектом.
 * Читает путь к vault из .notions.local.json, ничего не пишет.
 *
 * Выводит:
 *  - страницы без копии;
 *  - страницы, у которых source_hash в копии не совпадает с исходным MDX;
 *  - заметки в vault, исходник которых удалён;
 *  - [[ссылки]], которые не ведут ни на одну заметку.
 * Код выхода 1, если что-то из этого найдено.
 */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, basename } from 'node:path'

const root = process.cwd()
const configPath = join(root, '.notions.local.json')
if (!existsSync(configPath)) {
  console.error('Нет .notions.local.json. Скопируй .notions.local.example.json и укажи путь к vault.')
  process.exit(2)
}
const config = JSON.parse(readFileSync(configPath, 'utf8'))
const languages = config.languages ?? ['ru']
const vaultRoot = join(config.vault, config.folder ?? 'Notions')

function walk(dir, ext) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    return statSync(full).isDirectory() ? walk(full, ext) : full.endsWith(ext) ? [full] : []
  })
}

const sha1 = (text) => createHash('sha1').update(text).digest('hex')
const frontmatterValue = (text, key) => text.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'))?.[1].trim()

const sources = languages.flatMap((lang) => walk(join(root, 'src/content/notes', lang), '.mdx'))
const vaultFiles = walk(vaultRoot, '.md')
const vaultBySource = new Map()
for (const file of vaultFiles) {
  const source = frontmatterValue(readFileSync(file, 'utf8'), 'source')
  if (source) vaultBySource.set(source, file)
}

const missing = []
const stale = []
for (const file of sources) {
  const rel = relative(root, file)
  const hash = sha1(readFileSync(file, 'utf8'))
  const copy = vaultBySource.get(rel)
  if (!copy) missing.push({ rel, hash })
  else if (frontmatterValue(readFileSync(copy, 'utf8'), 'source_hash') !== hash) stale.push({ rel, hash })
}

const sourceSet = new Set(sources.map((f) => relative(root, f)))
const orphans = [...vaultBySource].filter(([source]) => !sourceSet.has(source)).map(([, file]) => relative(config.vault, file))

// Битые ссылки: [[имя]], [[имя#раздел]], [[имя|подпись]] должны вести на существующую заметку vault
const known = new Set(walk(config.vault, '.md').map((f) => basename(f, '.md').toLowerCase()))
const broken = []
for (const file of vaultFiles) {
  const text = readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, '').replace(/`[^`]*`/g, '')
  for (const [, target] of text.matchAll(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|[^\]]*)?\]\]/g)) {
    if (!known.has(target.trim().toLowerCase())) broken.push(`${relative(config.vault, file)} → [[${target.trim()}]]`)
  }
}

const section = (title, items) => {
  if (!items.length) return
  console.log(`\n${title} (${items.length})`)
  for (const item of items) console.log(`  ${typeof item === 'string' ? item : `${item.rel}  source_hash=${item.hash}`}`)
}

console.log(`Vault: ${vaultRoot}`)
console.log(`Страниц в проекте: ${sources.length}, копий в vault: ${vaultBySource.size}`)
section('Нет копии', missing)
section('Копия устарела', stale)
section('Исходник удалён, заметка осталась', orphans)
section('Битые ссылки', broken)

const problems = missing.length + stale.length + orphans.length + broken.length
console.log(problems ? '\nVault не синхронизирован.' : '\nVault синхронизирован.')
process.exit(problems ? 1 : 0)
