import { defineEventHandler, getQuery, sendRedirect } from 'h3'
import { ofetch } from 'ofetch'
import crypto from 'node:crypto'

/**
 * /api/images
 * Параметры:
 *  - q?: string        -- свободный запрос (если задан, make/model/year игнорируются)
 *  - make?: string
 *  - model?: string
 *  - year?: string|number
 *  - w?: number        -- ширина fallback-изображения (по умолчанию 960)
 *  - h?: number        -- высота fallback-изображения (по умолчанию 600)
 *
 * Алгоритм:
 *   1) Wikipedia REST /page/summary <query> → thumbnail/originalimage
 *      — пропускаем ответы вида "disambiguation"
 *   2) Fallback → picsum.photos/seed/<hash>/<w>/<h>
 */

export default defineEventHandler(async (event) => {
  const q = getQuery(event) as Record<string, string | undefined>
  const make = (q.make || '').trim()
  const model = (q.model || '').trim()
  const year = (q.year || '').trim()
  const free = (q.q || '').trim()

  const w = Number(q.w || 960)
  const h = Number(q.h || 600)

  // Составляем поисковые варианты (от более точных к общим)
  const candidates = [
    free,
    [make, model, year].filter(Boolean).join(' ').trim(),
    [make, model].filter(Boolean).join(' ').trim(),
    `${make}${model}`.trim(),
    [make, model, `(${year})`].filter(Boolean).join(' ').trim(),
  ].filter(Boolean) as string[]

  // 1) Wikipedia REST
  for (const title of candidates) {
    try {
      const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`
      const res = await ofetch<any>(url, { timeout: 4000 })

      // пропускаем страницы-развилки
      if (res?.type === 'disambiguation') continue

      const thumb: string | undefined = res?.thumbnail?.source || res?.originalimage?.source

      if (thumb && /^https?:\/\//.test(thumb)) {
        event.node.res.setHeader(
          'Cache-Control',
          'public, max-age=86400, stale-while-revalidate=86400',
        )
        return sendRedirect(event, thumb, 302)
      }
    } catch {
      // пробуем следующий вариант
    }
  }

  // 2) Fallback: стабильный плейсхолдер по seed
  const seedBase = free || [make, model, year].filter(Boolean).join(' ') || 'car'
  const seed = crypto.createHash('md5').update(seedBase).digest('hex').slice(0, 16)
  const picsum = `https://picsum.photos/seed/${seed}/${Math.max(1, w)}/${Math.max(1, h)}`
  event.node.res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=86400')
  return sendRedirect(event, picsum, 302)
})
