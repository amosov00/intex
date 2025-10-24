import { getQuery } from 'h3'
import type { H3Event } from 'h3'
import cars from '~~/server/data/cars.json'
import { defineEventHandler } from 'h3'

import type { SortKey } from '@/types/catalog'
import type { Car, CarsListResponse } from '@/types/cars'

function toInt(v: unknown, fallback: number) {
  const n = Number(v)
  return Number.isFinite(n) ? n : fallback
}
function toStr(v: unknown) {
  if (v == null) return ''
  return Array.isArray(v) ? String(v[0] ?? '') : String(v)
}

export default defineEventHandler((event: H3Event): CarsListResponse => {
  // 1) Распарсим query-параметры (приведём к строкам)
  const qp = getQuery(event)
  const q = toStr(qp.q).trim().toLowerCase()
  const make = toStr(qp.make).trim().toLowerCase()
  const model = toStr(qp.model).trim().toLowerCase()
  const body = toStr(qp.body).trim().toLowerCase()
  const sort = (toStr(qp.sort) as SortKey | '') || 'relevance'
  const page = toStr(qp.page) || '1'
  const pageSize = toStr(qp.pageSize) || '12'
  const yearMin = qp.yearMin
  const yearMax = qp.yearMax

  // 2) Базовый список
  let list: Car[] = [...(cars as Car[])]

  // 3) Поиск по make/model/body (регистронезависимый)
  if (q) {
    list = list.filter((c) => [c.make, c.model, c.body].some((v) => v.toLowerCase().includes(q)))
  }

  // 4) Точные фильтры
  if (make) list = list.filter((c) => c.make.toLowerCase() === make)
  if (model) list = list.filter((c) => c.model.toLowerCase() === model)
  if (body) list = list.filter((c) => c.body.toLowerCase() === body)

  // 5) Диапазон лет
  const yMin = toInt(yearMin, -Infinity)
  const yMax = toInt(yearMax, +Infinity)
  list = list.filter((c) => c.year >= yMin && c.year <= yMax)

  // 6) Сортировка
  switch (sort) {
    case 'price-asc':
      list.sort((a, b) => a.price - b.price)
      break
    case 'price-desc':
      list.sort((a, b) => b.price - a.price)
      break
    case 'year-asc':
      list.sort((a, b) => a.year - b.year)
      break
    case 'year-desc':
      list.sort((a, b) => b.year - a.year)
      break
    case 'relevance':
    default:
      // порядок из JSON
      break
  }

  // 7) Пагинация (границы и срез)
  const pageNum = Math.max(1, toInt(page, 1))
  const perPage = Math.min(48, Math.max(1, toInt(pageSize, 12)))
  const total = list.length
  const start = (pageNum - 1) * perPage
  const items = list.slice(start, start + perPage)

  // 8) Ответ (строго соответствует типу CarsListResponse)
  return {
    items,
    total,
    page: pageNum,
    pageSize: perPage,
  }
})
