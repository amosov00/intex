# 📘 Mini-Catalog (Nuxt 4 · Vue 3 · TypeScript · Tailwind)

Мини-каталог с универсальным списком и карточками для разных типов сущностей — например, автомобилей и ноутбуков.
Источник данных — локальные JSON-файлы, отдаваемые через Nuxt Server API.
Расширенные сведения подгружаются динамически: для ноутбуков используется мок-логика, а для автомобилей — реальная интеграция с внешним API и фолбэки.

Приложение поддерживает SSR / SPA-режимы, кэширование в Pinia, скелетоны, синхронизацию с URL, «умный» возврат на предыдущий список и проксирование изображений.

---

## ⚙️ Технологический стек

**Nuxt 4** (SSR + SPA), **Vue 3**, **TypeScript**, **Pinia (+persist)**, **Tailwind CSS** + `postcss-nesting`,
а также **ESLint / Stylelint / Prettier / Husky**.
Все конфигурации и скрипты находятся в корне репозитория.

---

## 🚀 Быстрый запуск

```bash
pnpm i              # установка зависимостей
pnpm dev            # запуск dev-сервера (SSR)
pnpm typecheck      # проверка типов
pnpm lint           # проверка линтером

# Сборка проекта
pnpm build && pnpm start           # SSR: .output/server → node .output/server/index.mjs
pnpm build:spa && pnpm preview:spa # SPA: .output/public → локальный preview
pnpm generate                      # SSG (по необходимости)
```

### Проверка качества

```bash
pnpm typecheck
pnpm lint
pnpm fix              # eslint --fix → stylelint --fix → prettier -w
pnpm format           # prettier -w .
pnpm format:check     # prettier -c .
pnpm check            # typecheck + lint + format:check (удобно для CI)
```

Перед каждым коммитом Husky с lint-staged автоматически прогоняет ESLint, Stylelint и Prettier по изменённым файлам. Подробности — в `package.json`.

---

## 🗂 Структура проекта

```text
.
├─ app/
│  ├─ app.vue
│  ├─ assets/css/
│  │  ├─ tailwind.css              # Tailwind + утилиты контейнера/секций + shimmer
│  │  └─ tokens.css                # цветовые токены и темы (brand, accent, тени и т.д.)
│  ├─ components/
│  │  ├─ SiteHeader.vue / SiteFooter.vue
│  │  ├─ ThemeToggle.vue
│  │  ├─ MediaCard.vue, SkeletonCard.vue, SkeletonDetails.vue, SkeletonSpecs.vue
│  │  ├─ Pagination.vue
│  │  └─ catalog/
│  │     ├─ CatalogToolbar.vue     # поиск, сортировка (через прокси v-model)
│  │     ├─ TagChips.vue           # выбор тегов (мульти/сингл, доступность)
│  │     └─ CatalogBack.vue        # «← Назад» с логикой умного возврата
│  ├─ layouts/
│  │  ├─ default.vue               # общий макет: хедер, хлебные крошки, контент
│  │  └─ clean.vue
│  ├─ pages/
│  │  ├─ index.vue                 # редирект или свитчер (при множестве каталогов)
│  │  └─ catalog/
│  │     ├─ [type]/index.vue       # универсальный список (поиск, сорт, URL-синк, SSR)
│  │     ├─ cars/[id].vue          # деталка авто (основные + расширенные данные)
│  │     └─ laptops/[id].vue       # деталка ноутбука (мок-характеристики)
│  ├─ composables/
│  │  ├─ useUrlQuerySync.ts        # двусторонняя синхронизация q/sort/page/tags
│  │  ├─ useCatalogRegistry.ts     # доступ к реестру типов
│  │  └─ useReturnTo.ts / useBreadcrumbs.ts
│  ├─ plugins/persistedstate.client.ts
│  └─ registry/catalogs.ts         # декларация каталогов и их адаптеров
│
├─ app/stores/
│  ├─ catalog.ts                    # кэш списка автомобилей
│  ├─ entities.ts                   # универсальный кэш (в резерве)
│  ├─ nav.ts                        # источник перехода (для Smart Back)
│  └─ theme.ts                      # переключение темы (light/dark)
│
├─ app/types/                       # типы для cars/laptops/ui/catalog
├─ server/
│  ├─ api/
│  │  ├─ cars.get.ts
│  │  ├─ cars/[id].get.ts
│  │  ├─ cars/[id]/extended.get.ts
│  │  ├─ laptops.get.ts
│  │  ├─ laptops/[id].get.ts
│  │  ├─ laptops/[id]/extended.get.ts
│  │  ├─ images.get.ts
│  │  └─ carquery.get.ts
│  └─ data/
│     ├─ cars.json
│     └─ laptops.json
│
├─ nuxt.config.ts, tailwind.config.js, tsconfig*.json, package.json, …
└─ README.md
```

---

## 🔌 Локальное API (Nitro)

### Автомобили

* `GET /api/cars` — поиск, фильтры, сортировка, пагинация → `{ items, total, page, pageSize }`
* `GET /api/cars/:id` — получение элемента по `id`
* `GET /api/cars/:id/extended` — расширенные характеристики через **CarQuery** с фолбэками и алиасами

### Ноутбуки

* `GET /api/laptops` — поиск по brand/model/cpu/gpu, сортировка и пагинация
* `GET /api/laptops/:id` — детальная запись
* `GET /api/laptops/:id/extended` — мок-характеристики (экран, батарея, порты и т.п.) с параметрами `delay`, `fail`

### Изображения

* `GET /api/images` — превью по `q` или `(make, model, year)`

  1. Запрос к Wikipedia REST `/page/summary/<title>`
  2. Fallback — Picsum (seed по MD5 от запроса)
     Поддерживаются `w` / `h`, выдаётся 302-редирект и результат кэшируется.

### Демозаглушка

* `GET /api/carquery` — упрощённый мок CarQuery с параметрами `delay` и `fail`.

---

## 🧭 Навигация и UX

* `/catalog/:type` — универсальный список: данные берутся из реестра, адаптируются под UI, есть скелетоны, поиск, сортировка, теги и пагинация с URL-синком.
* `/catalog/:type/:id` — типоспецифическая деталь: сначала базовые данные, затем расширенные (с отдельным прелоадером и обработкой ошибок).
* Хлебные крошки обновляются динамически.
* Компонент `CatalogBack` возвращает пользователя к предыдущему списку с теми же параметрами (если доступно).

---

## 🧱 Реестр каталогов

Файл `app/registry/catalogs.ts` определяет поддерживаемые типы и их настройки:

* `type`, `title`, `endpoint`, `sorts`, `tagField`, `routeBase`
* `adapt(raw) → UiCard` — функция преобразования сущности в карточку
* Хелперы: `AVAILABLE_CATALOGS`, `catalogList`, `catalogLink()`

---

## 🔀 Один или несколько каталогов

Количество доступных каталогов задаётся в `AVAILABLE_CATALOGS`.

* **Один каталог** — `/` редиректит на `/catalog/<first>`; свитчер типов скрыт.
* **Несколько каталогов** — `/` открывает страницу-свитчер с доступными типами.

Чтобы добавить новый каталог:

1. Добавьте ключ в `AVAILABLE_CATALOGS`
2. Опишите конфиг в `catalogs.<type>`
3. Реализуйте эндпоинты и типы

После этого `/catalog/<type>` заработает без дополнительной логики.

---

## 🗄 Pinia Stores

* **catalog** — кэш списка автомобилей
* **entities** — универсальное хранилище (зарезервировано для будущего)
* **nav** — навигационные данные для Smart Back
* **theme** — хранит текущую тему оформления

---

## 🎨 Стили и токены

* `tokens.css` — CSS-переменные для цветов, фоновых состояний, радиусов, теней и прочего
* `tailwind.css` — базовые утилиты, shimmer-эффекты и контейнерные стили

---

## 🧪 Проверочные сценарии

* `/catalog/cars/99999` или `/catalog/laptops/99999` → 404 UX
* `?delay=3000&fail=100` на странице ноутбуков → демонстрация обработки ошибок
* Проверка / отладка изображений → редирект 302 (Wiki → Picsum)

---

## 🧹 Линтинг и форматирование

* **ESLint** — парсер `vue-eslint-parser` + TS, поддержка Vue SFC и макросов, ослаблены строгие правила
* **Stylelint** — на базе `stylelint-config-recommended-vue`, `standard` и `tailwindcss`, разрешены `:deep` / `:global`
* **Prettier** — финальное автоформатирование
  Все параметры можно найти в `.stylelintrc.cjs`, `eslint.config.mjs`, `package.json`.

---

## 🔄 Поток данных

1. **Список** — страница получает конфигурацию из реестра, делает `$fetch`, адаптирует результат и рендерит карточки.
2. **Деталь** — сначала отображает базу, затем асинхронно догружает «характеристики».
3. **Картинки** — поле `image` указывает на `/api/images?...`, сервер возвращает ссылку на Wiki или fallback из Picsum.