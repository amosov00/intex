import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

type UrlState = {
  q: string
  sort: string
  page: number
  pageSize: number
  tags: string[]
}

export function useUrlQuerySync(defaults?: Partial<UrlState>) {
  const route = useRoute()
  const router = useRouter()

  const q = ref<string>((route.query.q as string) || defaults?.q || '')
  const sort = ref<string>((route.query.sort as string) || defaults?.sort || 'relevance')
  const page = ref<number>(Number(route.query.page || defaults?.page || 1))
  const pageSize = ref<number>(Number(route.query.pageSize || defaults?.pageSize || 12))
  const tags = ref<string[]>(
    typeof route.query.tags === 'string'
      ? (route.query.tags as string).split(',').filter(Boolean)
      : (defaults?.tags ?? []),
  )

  function syncUrl() {
    router.replace({
      query: {
        q: q.value || undefined,
        sort: sort.value !== 'relevance' ? sort.value : undefined,
        page: page.value > 1 ? String(page.value) : undefined,
        pageSize: pageSize.value !== 12 ? String(pageSize.value) : undefined,
        tags: tags.value.length ? tags.value.join(',') : undefined,
      },
    })
  }
  watch([q, sort, page, pageSize, tags], syncUrl, { deep: true })

  return { q, sort, page, pageSize, tags, syncUrl }
}
