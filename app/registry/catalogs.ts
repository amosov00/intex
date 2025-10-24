import type { UiCard } from '@/types/ui'

export const AVAILABLE_CATALOGS = ['cars', 'laptops'] as const
export type CatalogType = (typeof AVAILABLE_CATALOGS)[number]

/* eslint-disable no-unused-vars */
export type CatalogDef = {
  type: CatalogType
  title: string
  endpoint: `/api/${string}`
  sorts: Array<{ value: string; label: string }>
  tagField?: string
  adapt: (_raw: any) => UiCard
  extractTags?: (_rawList: any[]) => string[]

  // необязательные UI-поля (для Switcher/редиректов)
  icon?: string
  description?: string
  /** если не задан, ссылка будет `/catalog/${type}` */
  routeBase?: `/catalog/${string}`
}

export const catalogs: Record<CatalogType, CatalogDef> = {
  cars: {
    type: 'cars',
    title: 'Авто',
    endpoint: '/api/cars',
    sorts: [
      { value: 'relevance', label: 'По релевантности' },
      { value: 'price-asc', label: 'Цена: ↑' },
      { value: 'price-desc', label: 'Цена: ↓' },
      { value: 'year-asc', label: 'Год: ↑' },
      { value: 'year-desc', label: 'Год: ↓' },
    ],
    tagField: 'body',
    icon: 'lucide:car',
    description: 'Подборка авто по параметрам',
    // routeBase: '/catalog/cars', // можно не задавать
    adapt(raw: any) {
      return {
        id: raw.id,
        to: `/catalog/cars/${raw.id}`,
        image: raw.image,
        title: `${raw.make} ${raw.model}`,
        subtitle: `${raw.body ?? ''}${raw.body ? ' · ' : ''}${raw.year}`,
        price: Number(raw.price) || 0,
        tag: raw.body ?? undefined,
      }
    },
  },

  laptops: {
    type: 'laptops',
    title: 'Ноутбуки',
    endpoint: '/api/laptops',
    sorts: [
      { value: 'relevance', label: 'По релевантности' },
      { value: 'price-asc', label: 'Цена: ↑' },
      { value: 'price-desc', label: 'Цена: ↓' },
      { value: 'year-asc', label: 'Год: ↑' },
      { value: 'year-desc', label: 'Год: ↓' },
    ],
    tagField: 'size',
    icon: 'lucide:laptop',
    description: 'Модели по цене, CPU, RAM и экрану',
    // routeBase: '/catalog/laptops',
    adapt(raw: any) {
      return {
        id: raw.id,
        to: `/catalog/laptops/${raw.id}`,
        image: raw.image,
        title: `${raw.brand} ${raw.model}`,
        subtitle: `${raw.cpu} · ${raw.ram}GB · ${raw.storage}GB · ${raw.year}`,
        price: Number(raw.price) || 0,
        tag: raw.size ?? undefined, // например "13.3\"", "15.6\""
      }
    },
  },
} as const

// списки/поиск
export const catalogList = AVAILABLE_CATALOGS.map((k) => catalogs[k])

export function getCatalogDef(type: string | undefined) {
  return (type && (catalogs as Record<string, CatalogDef>)[type]) || null
}

// удобная ссылка для плиток/редиректов
export function catalogLink(c: CatalogDef) {
  return c.routeBase ?? (`/catalog/${c.type}` as const)
}

export function getFirstCatalogType(): CatalogType {
  return AVAILABLE_CATALOGS[0]
}
