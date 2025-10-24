import { defineEventHandler, createError } from 'h3'
import { ofetch } from 'ofetch'
import cars from '~~/server/data/cars.json'

// Тип CarQueryTrim — как в твоих типах; добавим model_source для пометки
type CarQueryTrim = Record<string, any> & { model_source?: 'carquery' | 'mock' }

// На случай JSONP/кривого JSON
function parseMaybeJsonp(input: unknown): any {
  if (typeof input !== 'string') return input
  const match = input.match(/\{[\s\S]*\}$/)
  if (match) {
    try {
      return JSON.parse(match[0])
    } catch {
      /* noop: try next alias */
    }
  }
  try {
    return JSON.parse(input)
  } catch {
    return null
  }
}

async function fetchTrims(url: string, make: string, model: string, year: number) {
  const raw = await ofetch(url, {
    method: 'GET',
    params: { cmd: 'getTrims', make, model, year: String(year), fmt: 'json' },
    responseType: 'text',
  })
  const parsed = parseMaybeJsonp(raw)
  const arr = (parsed?.Trims as CarQueryTrim[] | null) ?? null
  if (Array.isArray(arr)) {
    for (const t of arr) t.model_source = 'carquery'
  }
  return arr
}

// Хард-фолбэки для известных капризных моделей
const SPECIAL_MODEL_ALIASES: Record<string, string[]> = {
  // ключ = `${make}|${model}|${year?}` (year опционален)
  'mazda|3': ['3', 'Mazda3', 'Mazda 3'],
  'tesla|3': ['3', 'Model3', 'Model 3'],
}

const MOCK_TRIM_BY_KEY: Record<string, CarQueryTrim> = {
  'mazda|3': {
    model_trim: '2.0 Skyactiv-G',
    model_drive: 'FWD',
    model_transmission_type: '6MT/6AT',
    model_engine_type: 'I4',
    model_engine_power_hp: 155,
    model_source: 'mock',
  },
}

export default defineEventHandler(async (event) => {
  const id = Number(event.context.params?.id)
  if (!Number.isFinite(id)) {
    throw createError({ statusCode: 400, statusMessage: 'Bad id' })
  }

  const base = (cars as any[]).find((c) => c.id === id)
  if (!base) return null

  const make: string = base.make
  const model: string = String(base.model)
  const year: number = Number(base.year)
  const url = 'https://www.carqueryapi.com/api/0.3/'

  // 1) Кандидаты модели (разные написания)
  const key = `${make}`.toLowerCase() + '|' + `${model}`.toLowerCase()
  const aliases = SPECIAL_MODEL_ALIASES[key] ?? [
    model,
    model.replace(/\s+/g, ''),
    `${make} ${model}`,
  ]

  let trims: CarQueryTrim[] | null = null
  for (const m of aliases) {
    try {
      const r = await fetchTrims(url, make, m, year)
      if (r && r.length) {
        trims = r
        break
      }
    } catch {
      // пробуем следующий вариант
    }
  }

  // 2) Хард-фолбэк — отдаём псевдо-трим, чтобы UI не пустел
  if (!trims || trims.length === 0) {
    const mock = MOCK_TRIM_BY_KEY[key]
    if (mock) {
      trims = [mock]
    } else {
      // если совсем нечего — вернём null как раньше
      return null
    }
  }

  return trims
})
