#!/usr/bin/env node
/**
 * Проверка архитектуры компонентов: слои зависят друг от друга только сверху вниз.
 *
 *   pages, layouts  →  modules  →  components  →  ui
 *
 * Правила:
 *   1. ui не импортирует из components, modules, pages, layouts.
 *   2. components не импортируют из modules, pages, layouts.
 *   3. modules не импортируют из pages, layouts.
 *   4. Чужой модуль импортируется только через его index.ts (modules/<Name>), без deep import.
 *
 * Запуск: node scripts/arch-check.mjs. Код выхода 1, если есть нарушения.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve, sep, dirname } from 'node:path'

const root = process.cwd()
const srcDir = resolve(root, 'src')
const exts = ['.ts', '.astro', '.mjs']
const skipDirs = new Set(['node_modules', '.astro', 'content'])

// Какие слои запрещены для каждого слоя.
const forbidden = {
  ui: ['components', 'modules', 'pages', 'layouts'],
  components: ['modules', 'pages', 'layouts'],
  modules: ['pages', 'layouts'],
}
const hint = {
  ui: 'Примитив не знает о домене: передай нужное через props или slot.',
  components: 'Составной компонент не знает о модулях и страницах: передай данные через props или slot.',
  modules: 'Модуль не знает о страницах и каркасах: страница собирает модуль, а не наоборот.',
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (skipDirs.has(name)) continue
    const full = join(dir, name)
    if (statSync(full).isDirectory()) walk(full, out)
    else if (exts.some((e) => name.endsWith(e))) out.push(full)
  }
  return out
}

/** Слой и имя модуля по пути внутри src. */
function locate(abs) {
  const parts = relative(srcDir, abs).split(sep)
  const layer = parts[0]
  if (layer === 'modules' && parts.length > 1) return { layer, module: parts[1], rest: parts.slice(2) }
  return { layer, module: null, rest: parts.slice(1) }
}

/** Строки с импортами: import ... from, export ... from, import(). Возвращает [{spec, line}]. */
function imports(text) {
  const found = []
  const re = /(?:\bimport\s+(?:[^'"()]*?\sfrom\s+)?|\bexport\s+[^'"()]*?\sfrom\s+|\bimport\s*\(\s*)(['"])([^'"]+)\1/g
  let m
  while ((m = re.exec(text))) {
    found.push({ spec: m[2], line: text.slice(0, m.index).split('\n').length })
  }
  return found
}

const violations = []
for (const file of walk(srcDir)) {
  const from = locate(file)
  const rel = relative(root, file)
  for (const { spec, line } of imports(readFileSync(file, 'utf8'))) {
    if (!spec.startsWith('.')) continue
    const target = locate(resolve(dirname(file), spec))
    if (target.layer.startsWith('..')) continue

    if (forbidden[from.layer]?.includes(target.layer)) {
      violations.push({ rel, line, spec, msg: `слой «${from.layer}» не может импортировать слой «${target.layer}».`, fix: hint[from.layer] })
      continue
    }
    if (target.layer === 'modules' && target.module) {
      // Чужой модуль (или модуль из другого слоя): допустим только вход index.ts.
      const own = from.layer === 'modules' && from.module === target.module
      if (!own && target.rest.length > 0 && !(target.rest.length === 1 && /^index(\.\w+)?$/.test(target.rest[0]))) {
        violations.push({
          rel, line, spec,
          msg: `deep import в модуль «${target.module}»: ${target.rest.join('/')}.`,
          fix: `Импортируй через публичный вход: modules/${target.module} (index.ts). Нужное экспортируй из index.ts модуля.`,
        })
      }
    }
  }
}

if (violations.length === 0) {
  console.log('arch: нарушений слоёв нет.')
  process.exit(0)
}
console.error(`arch: найдено нарушений: ${violations.length}\n`)
for (const v of violations) {
  console.error(`${v.rel}:${v.line}\n  import '${v.spec}'\n  Нарушено: ${v.msg}\n  Как исправить: ${v.fix}\n`)
}
process.exit(1)
