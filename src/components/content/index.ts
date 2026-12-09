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

/**
 * Компоненты, доступные в любом .mdx без импортов.
 * Страница передаёт их в <Content components={mdxComponents} />.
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
  // Подмена HTML-элементов из Markdown
  table: Table,
}
