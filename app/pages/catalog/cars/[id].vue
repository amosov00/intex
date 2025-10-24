<template>
  <section class="section-container section">
    <CatalogBack :type="catalogType" />

    <!-- База -->
    <SkeletonDetails v-if="pendingBase" />

    <!-- 404 -->
    <div v-else-if="notFound" class="detail__error">
      Товар не найден.
      <NuxtLink :to="`/catalog/${catalogType}`" class="retry">← Вернуться к списку</NuxtLink>
    </div>

    <div v-else-if="errorBase" class="detail__error">
      Не удалось загрузить товар.
      <button class="retry" type="button" @click="loadBase()">Повторить</button>
    </div>

    <!-- Контент -->
    <article v-else class="detail">
      <header class="detail__head">
        <h1 class="detail__title">{{ base!.make }} {{ base!.model }} · {{ base!.year }}</h1>
        <p class="detail__subtitle">{{ base!.body }} · {{ priceFormatted }}</p>
      </header>

      <figure class="detail__image">
        <img
          :src="base!.image"
          :alt="`${base!.make} ${base!.model}`"
          loading="lazy"
          decoding="async"
        />
      </figure>

      <!-- Характеристики -->
      <section class="detail__specs">
        <template v-if="pendingExt">
          <SkeletonSpecs />
        </template>

        <template v-else-if="errorExt">
          <h2 class="detail__block-title">Характеристики</h2>
          <div class="detail__error">
            Не удалось получить расширенную информацию.
            <button class="retry" type="button" @click="loadExt()">Повторить</button>
          </div>
        </template>

        <template v-else>
          <h2 class="detail__block-title">Характеристики</h2>
          <ul class="detail__list">
            <li v-if="ext?.engine_type">Двигатель: {{ ext.engine_type }}</li>
            <li v-if="ext?.trim">Комплектация: {{ ext.trim }}</li>
            <li v-if="ext?.drive">Привод: {{ ext.drive }}</li>
            <li v-if="ext?.transmission">КПП: {{ ext.transmission }}</li>
            <li v-if="ext?.engine_power_hp">Мощность: {{ ext.engine_power_hp }} hp</li>
            <li v-if="ext?.zero_to_100_kph">0–100: {{ ext.zero_to_100_kph }} сек.</li>
            <li v-if="ext?.top_speed_kph">Макс. скорость: {{ ext.top_speed_kph }} км/ч</li>
          </ul>
        </template>
      </section>
    </article>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, watch, watchEffect, onMounted, onBeforeUnmount } from 'vue'
import type { Car } from '@/types/cars'
import type { CarExtended } from '@/types/cars'
import { useCatalogStore } from '@/stores/catalog'
import SkeletonDetails from '@/components/SkeletonDetails.vue'
import SkeletonSpecs from '@/components/SkeletonSpecs.vue'
import CatalogBack from '@/components/catalog/CatalogBack.vue'
import { useBreadcrumbTail } from '@/composables/useBreadcrumbs'
import { useRoute } from 'vue-router'
import { useHead } from '#imports'

const route = useRoute()
const store = useCatalogStore()
const id = Number(route.params.id)

const { setBreadcrumbTail } = useBreadcrumbTail()

const catalogType = computed(() => (route.params.type as string) || 'cars')

const pendingBase = ref(true)
const errorBase = ref<string | null>(null)
const base = ref<Car | null>(null)

const pendingExt = ref(true)
const errorExt = ref<string | null>(null)
const ext = ref<CarExtended | null>(null)

async function withMinDelay<T>(p: Promise<T>, ms = 400): Promise<T> {
  const [res] = await Promise.all([
    p.catch((e) => {
      throw e
    }),
    new Promise((r) => setTimeout(r, ms)),
  ])
  return res
}

function isNotFoundError(e: any): boolean {
  return (
    e?.statusCode === 404 ||
    e?.response?.status === 404 ||
    e?.data?.statusCode === 404 ||
    e?.status === 404
  )
}

const notFound = ref(false)

async function loadBase() {
  pendingBase.value = true
  errorBase.value = null
  notFound.value = false
  base.value = null
  try {
    // store.fetchById — быстрый, добавим небольшой min delay, чтобы скелетон был виден при плохой сети
    base.value = await withMinDelay(store.fetchById(id), 300)
  } catch (e: any) {
    if (isNotFoundError(e)) {
      notFound.value = true
      setBreadcrumbTail(null)
    } else {
      errorBase.value = e?.message || 'error'
    }
  } finally {
    pendingBase.value = false
  }
}

async function loadExt() {
  if (notFound.value) return

  pendingExt.value = true
  errorExt.value = null
  ext.value = null
  try {
    // нормализованный источник extended-данных
    const data = await store.fetchExtended(id) // возвращает CarExtended | null
    // немного задержим шимер, чтобы взгляд успел «прочитать» скелет
    if (import.meta.dev) await new Promise((r) => setTimeout(r, 250))
    ext.value = data
  } catch (e: any) {
    errorExt.value = e?.message || 'error'
  } finally {
    pendingExt.value = false
  }
}

// начальная загрузка
onMounted(async () => {
  await loadBase()
  if (!notFound.value) loadExt()
})

const priceFormatted = computed(() =>
  base.value
    ? new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
      }).format(base.value.price)
    : '',
)

// когда base загрузилась — показываем в крошках «Toyota Camry» (пример)
watch(
  () => base.value,
  (b) => {
    setBreadcrumbTail(b ? `${b.make} ${b.model}` : null)
  },
  { immediate: true },
)

watchEffect(() => {
  if (notFound.value) useHead({ title: 'Не найдено — Каталог' })
})

// по выходу со страницы — очистим, чтобы не «залипало»
onBeforeUnmount(() => setBreadcrumbTail(null))
</script>

<style scoped lang="postcss">
.detail__error {
  @apply text-sm;
  color: #d11;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.retry {
  @apply inline-flex items-center px-2 py-1 rounded border text-xs;
  border-color: var(--bg-card-border);
  background: var(--bg-card);
  color: var(--text-primary);
}
.retry:focus-visible {
  box-shadow: 0 0 0 2px var(--accent);
}

.detail__head {
  @apply mb-4;
}
.detail__title {
  @apply text-2xl font-semibold;
  color: var(--text-primary);
}
.detail__subtitle {
  @apply text-sm;
  color: var(--text-secondary);
}

.detail__image {
  @apply my-4 overflow-hidden rounded-lg border;
  border-color: var(--bg-card-border);
}
.detail__image img {
  @apply w-full h-auto block;
}

.detail__specs {
  @apply mt-6;
}
.detail__block-title {
  @apply text-lg font-semibold mb-2;
  color: var(--text-primary);
}
.detail__list {
  @apply list-disc pl-5 space-y-1;
  color: var(--text-secondary);
}
</style>
