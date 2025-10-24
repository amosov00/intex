import { defineEventHandler, createError, getQuery } from 'h3'
import { ofetch } from 'ofetch'

/** CarQuery иногда отвечает JSONP; парсим безопасно */
function parseMaybeJsonp(input: unknown): any {
  if (typeof input !== 'string') return input
  const match = input.match(/\{[\s\S]*\}$/)
  if (match) {
    try {
      return JSON.parse(match[0])
    } catch {
      /* noop */
    }
  }
  try {
    return JSON.parse(input)
  } catch {
    return null
  }
}

export default defineEventHandler(async (event) => {
  const q = getQuery(event)
  const make = String(q.make ?? '')
  const model = String(q.model ?? '')
  const year = String(q.year ?? '')
  if (!make || !model || !year) {
    throw createError({ statusCode: 400, statusMessage: 'make, model, year are required' })
  }

  const url = 'https://www.carqueryapi.com/api/0.3/'
  const raw = await ofetch(url, {
    method: 'GET',
    params: { cmd: 'getTrims', make, model, year, fmt: 'json' },
    responseType: 'text',
  })
  const parsed = parseMaybeJsonp(raw)
  return parsed?.Trims ?? []
})
