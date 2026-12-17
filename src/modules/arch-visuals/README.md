# Модуль arch-visuals

Интерактивные схемы для конспектов раздела Software Architecture. Расчёт в чистых функциях (`tradeoffs.ts`, `modularity.ts`), на SVG рисуется результат, управление нативными `<input type="range">` и кнопками.

- `TradeoffBoard`: доска компромиссов архитектурных характеристик. Ползунок задаёт приоритет (0 не важна … 3 primary), связи conflict и synergy передают давление соседям. Пресеты: бизнес-требования из таблицы книги и примеры доменов. Клик по узлу показывает все связи характеристики. Каждая связь помечена источником: книга «Fundamentals of Software Architecture» или открытые источники. Проп `preset` включает пресет при загрузке.
- `MainSequenceDiagram`: instability, abstractness и distance модуля на графике Main Sequence с зонами Pain и Uselessness.
- `CohesionTension`: треугольник REP, CCP, CRP; выключенный принцип подсвечивает цену отказа от него.
- `arch-vis.css`: общие стили на токенах проекта.

Публичный вход `index.ts`. Компоненты зарегистрированы в `src/layouts/mdx-components.ts`, поэтому в `.mdx` пишутся без импорта.
