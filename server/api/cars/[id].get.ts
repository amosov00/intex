import { defineEventHandler, createError } from 'h3'
import cars from '~~/server/data/cars.json'
import type { CarByIdResponse } from '@/types/cars'

export default defineEventHandler((event): CarByIdResponse => {
  const id = Number(event.context.params?.id)
  const list = cars as CarByIdResponse[]
  const found = list.find((c) => c.id === id)
  if (!found) {
    throw createError({ statusCode: 404, statusMessage: 'Car not found' })
  }
  return found
})
