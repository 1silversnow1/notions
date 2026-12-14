# Модуль css-visuals

Интерактивные схемы для конспектов по CSS. Раскладку считают чистые функции по формулам CSS, а на SVG рисуется результат. Управление нативными `<input type="range">`.

- `FlexGrowDiagram`: как `flex-grow` и `flex-shrink` делят свободное место. Расчёт в `flex-grow.ts`.
- `GridFitDiagram`: `auto-fit` против `auto-fill`. Расчёт в `grid-fit.ts`.
- `vis.css`: общие стили на токенах проекта.

Публичный вход `index.ts`. Компоненты зарегистрированы в `src/layouts/mdx-components.ts` (слой components не импортирует модули), поэтому в `.mdx` пишутся без импорта.
