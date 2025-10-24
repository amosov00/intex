import { getQuery } from 'h3'
import type { H3Event } from 'h3'
import dataset from '~~/server/data/laptops.json'
import type { LaptopsListResponse } from '@/types/laptops'
import { defineEventHandler } from 'h3'

function toInt(v: unknown, fb: number) {
  const n = Number(v)
  return Number.isFinite(n) ? n : fb
}
function toStr(v: unknown) {
  if (v == null) return ''
  return Array.isArray(v) ? String(v[0] ?? '') : String(v)
}

export default defineEventHandler((event: H3Event): LaptopsListResponse => {
  const qp = getQuery(event)
  const q = toStr(qp.q).trim().toLowerCase()
  const sort = toStr(qp.sort) || 'relevance'
  const pageNum = Math.max(1, toInt(qp.page, 1))
  const perPage = Math.min(48, Math.max(1, toInt(qp.pageSize, 12)))

  let list = [...(dataset as any[])]

  if (q) {
    list = list.filter((l) =>
      [l.brand, l.model, l.cpu, l.gpu]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    )
  }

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
      /* как в JSON */ break
  }

  const total = list.length
  const start = (pageNum - 1) * perPage
  const items = list.slice(start, start + perPage)

  return { items, total, page: pageNum, pageSize: perPage }
})
