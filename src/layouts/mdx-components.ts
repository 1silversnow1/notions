import { mdxComponents as contentComponents } from '../components/content'
import { FlexGrowDiagram, GridFitDiagram } from '../modules/css-visuals'
import { TradeoffBoard, MainSequenceDiagram, CohesionTension } from '../modules/arch-visuals'
import { FlexPlayground, GridPlayground } from '../modules/playground'

/**
 * Компоненты, доступные в любом .mdx без импортов: составные компоненты слоя components
 * плюс компоненты модулей. Собирается здесь, на уровне layouts, потому что слой components
 * не импортирует модули (проверка `npm run arch`).
 * Новый модульный компонент для конспектов добавляется сюда, а новый общий компонент в components/content/index.ts.
 */
export const mdxComponents = {
  ...contentComponents,
  FlexGrowDiagram,
  GridFitDiagram,
  FlexPlayground,
  GridPlayground,
  TradeoffBoard,
  MainSequenceDiagram,
  CohesionTension,
}
