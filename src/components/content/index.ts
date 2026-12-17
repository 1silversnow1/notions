import Code from './Code.astro'
import Note from './Note.astro'
import Toggles from './Toggles.astro'
import Toggle from './Toggle.astro'
import Tabs from './Tabs.astro'
import Tab from './Tab.astro'
import Cols from './Cols.astro'
import Summary from './Summary.astro'
import Glossary from './Glossary.astro'
import Term from './Term.astro'
import Figure from './Figure.astro'
import Table from './Table.astro'
import PageLink from './PageLink.astro'
import Flow from './Flow.astro'
import Img from './Img.astro'
import Video from './Video.astro'
import Files from './Files.astro'
import File from './File.astro'
import FileKind from './FileKind.astro'

/**
 * Компоненты, доступные в любом .mdx без импортов.
 * Здесь только компоненты слоя components. Компоненты модулей добавляет src/layouts/mdx-components.ts:
 * слой components не импортирует модули. Страница передаёт итоговую карту в <Content components={...} />.
 * Новый компонент для конспектов добавляется здесь, стили в src/styles/components/.
 */
export const mdxComponents = {
  Code,
  Note,
  Toggles,
  Toggle,
  Tabs,
  Tab,
  Cols,
  CodeCols: Cols,
  Summary,
  Glossary,
  Term,
  Figure,
  PageLink,
  Flow,
  Img,
  Video,
  Files,
  File,
  FileKind,
  // Подмена HTML-элементов из Markdown
  table: Table,
}
