// @ts-check
import { defineConfig } from 'astro/config'
import mdx from '@astrojs/mdx'
import { unified } from '@astrojs/markdown-remark'
import { remarkCodeBlocks } from './src/plugins/remark-code-blocks.mjs'

// SITE_URL и BASE_PATH задаёт CI при публикации на GitHub Pages (например /notions).
// Локально остаются значения по умолчанию, и сайт работает от корня.
export default defineConfig({
  site: process.env.SITE_URL,
  base: process.env.BASE_PATH ?? '/',
  trailingSlash: 'always',
  markdown: {
    // Astro 7 по умолчанию использует Sätteri без remark-плагинов. Нужен unified,
    // чтобы наш плагин превращал fenced code в компонент Code (заголовок, роль слоя, подсвеченные строки).
    processor: unified({
      remarkPlugins: [remarkCodeBlocks],
      smartypants: false,
    }),
    syntaxHighlight: false,
  },
  integrations: [mdx()],
})
