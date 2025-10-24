<template>
  <!-- skip-link -->
  <a
    href="#main-content"
    class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 px-3 py-2 rounded-md"
    style="background: var(--accent); color: var(--text-inverted)"
  >
    Перейти к содержимому
  </a>

  <header class="site-header">
    <div class="site-header__inner section-container">
      <NuxtLink to="/" class="site-header__brand" aria-label="На главную">
        <span
          class="brand-logo"
          :class="{ 'brand-logo--pulse': isLoadingLogo }"
          aria-hidden="true"
        />
        <span class="site-header__brand-text">IntexTech Catalog</span>
      </NuxtLink>

      <nav v-if="links.length" class="site-header__nav" aria-label="Основная навигация">
        <NuxtLink
          v-for="(link, i) in links"
          :key="i"
          :to="link.to"
          class="site-header__nav-link"
          :aria-current="$route.path === link.to ? 'page' : undefined"
        >
          {{ link.label }}
        </NuxtLink>
      </nav>

      <div class="site-header__actions">
        <ThemeToggle />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import ThemeToggle from '~/components/ThemeToggle.vue'

const links = [
  { label: 'Каталог', to: '/' },
  { label: 'О проекте', to: '/about' },
]

const isLoadingLogo = ref(true)
onMounted(() => {
  // уберём пульс через короткий промежуток
  setTimeout(() => (isLoadingLogo.value = false), 700)
})
</script>

<style scoped lang="postcss">
.site-header {
  background-color: var(--bg-card);
  border-bottom: 1px solid var(--bg-card-border);
  box-shadow: var(--shadow-card);
}

.site-header__inner {
  @apply py-3 flex items-center justify-between gap-3;
}

.site-header__brand {
  @apply inline-flex items-center gap-2 font-semibold text-lg rounded focus:outline-none;
  flex-grow: 1;
  text-decoration: none;

  &:focus-visible {
    box-shadow: 0 0 0 2px var(--accent);
  }
}

.brand-logo {
  width: 32px;
  height: 32px;
  background: var(--brand);
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease,
    filter 0.15s ease;
}

.brand-logo--pulse {
  @apply animate-pulse;
  background: color-mix(in oklab, var(--brand) 90%, white);
}

.site-header__brand-text {
  color: var(--brand);
}

.site-header__nav {
  @apply hidden sm:flex items-center gap-5;
}

.site-header__nav-link {
  @apply text-sm rounded px-1 py-0.5 focus:outline-none;
  color: var(--text-secondary);
  transition: color 0.2s ease;

  &:hover {
    color: var(--text-primary);
  }
  &:focus-visible {
    box-shadow: 0 0 0 2px var(--accent);
  }
}

.site-header__actions {
  @apply flex items-center gap-2;
}
</style>
