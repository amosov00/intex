import { getQuery } from 'h3'
import type { LaptopExtended } from '@/types/laptops'
import { defineEventHandler, createError } from 'h3'

export default defineEventHandler(async (event) => {
  const { delay = '0', fail = '0' } = getQuery(event)
  const ms = Math.max(0, Number(delay) || 0)
  const failPct = Math.max(0, Math.min(100, Number(fail) || 0))

  if (ms) await new Promise((r) => setTimeout(r, ms))
  if (Math.random() * 100 < failPct) {
    throw createError({ statusCode: 502, statusMessage: 'Upstream failed' })
  }

  // простейший мок
  const ext: LaptopExtended = {
    screen_size_in: 14,
    screen_resolution: '2880×1800',
    battery_wh: 70,
    weight_kg: 1.3,
    ports: ['USB-C', 'Thunderbolt 4', 'Audio jack'],
    os: 'Windows 11 / macOS',
  }
  return ext
})
