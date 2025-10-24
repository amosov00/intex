import { defineEventHandler, createError } from 'h3'
import laptops from '~~/server/data/laptops.json'
import type { LaptopByIdResponse } from '@/types/laptops'

export default defineEventHandler((event): LaptopByIdResponse => {
  const id = Number(event.context.params?.id)
  const list = laptops as LaptopByIdResponse[]
  const found = list.find((l) => l.id === id)
  if (!found) throw createError({ statusCode: 404, statusMessage: 'Laptop not found' })
  return found
})
