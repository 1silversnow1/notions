# Notions

Личный сайт технических конспектов: боковое дерево страниц как в Notion, русский, украинский и английский языки, поиск по конспектам, группам и тексту.

## Запуск

```bash
npm install
npm run search:dev   # один раз: индекс поиска для dev-сервера
npm run dev          # http://localhost:4321/ru/
```

`npm install` ставит git-хуки проверки утечек. Личные слова для проверки: скопируйте `.leakcheck.local.example.json` в `.leakcheck.local.json` и впишите свои.

## Как писать конспекты

```bash
npm run new -- frontend/client-cache/rtk-query --title "RTK Query" --template library
```

Живой образец всех компонентов открыт на `/ru/kit/` (файл `src/content/notes/ru/kit.mdx`). Правила: `CLAUDE.md`. Устройство проекта: `docs/architecture.md`.

## Команды

| Команда | Что делает |
| --- | --- |
| `npm run dev` | Dev-сервер |
| `npm run build` | Сборка в `dist/` и индекс поиска |
| `npm run preview` | Просмотр собранного сайта |
| `npm run check` | Проверка типов и Astro |
| `npm run search:dev` | Индекс поиска для dev-сервера |
| `npm run leakcheck` | Проверка, что в репозитории нет ничего из рабочего проекта |
| `npm run new -- <путь>` | Заготовка конспекта из шаблона |
