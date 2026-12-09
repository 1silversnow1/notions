import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

/**
 * Конспекты. Путь файла задаёт язык и место в дереве:
 *   src/content/notes/<язык>/<группа>/<страница>/<вложенная>.mdx
 * index.mdx внутри папки это страница самой папки.
 */
const notes = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    /** Эмодзи в меню и бейджах. */
    icon: z.string().optional(),
    /** Порядок среди соседей в меню. */
    order: z.number().default(100),
    /** stub: точка входа без текста, draft: пишется, done: готово. */
    status: z.enum(['stub', 'draft', 'done']).default('done'),
    tags: z.array(z.string()).default([]),
    /** Легенда ролей под заголовком: какой цвет блоков кода что значит. */
    legend: z
      .array(z.object({ role: z.enum(['a', 'b', 'c', 'd', 'e', 'f']), label: z.string() }))
      .optional(),
    updated: z.coerce.date().optional(),
  }),
})

export const collections = { notes }
