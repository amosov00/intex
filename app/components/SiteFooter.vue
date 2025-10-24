<template>
  <footer class="site-footer">
    <div class="site-footer__inner section-container">
      <p class="site-footer__copy">
        © {{ year }} —
        <NuxtLink to="/" class="site-footer__brand">Intex Tech Catalog</NuxtLink>
      </p>

      <nav v-if="computedLinks.length" class="site-footer__links" aria-label="Footer">
        <component
          v-for="(link, i) in computedLinks"
          :is="link.external ? 'a' : 'NuxtLink'"
          :key="i"
          :href="link.external ? link.to : undefined"
          :to="!link.external ? link.to : undefined"
          :target="link.external ? '_blank' : undefined"
          :rel="link.external ? 'noopener noreferrer' : undefined"
          class="site-footer__link"
        >
          {{ link.label }}
        </component>
      </nav>

      <p class="site-footer__tech">
        Сделано на <span class="font-semibold">Nuxt 4</span> +
        <span class="font-semibold">Tailwind 3</span>
      </p>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { computed } from 'vue'
type FooterLink = { label: string; to: string; external?: boolean }

const props = defineProps<{ links?: FooterLink[] }>()
const year = new Date().getFullYear()

const computedLinks = computed<FooterLink[]>(
  () =>
    props.links ?? [
      { label: 'Каталог', to: '/' },
      { label: 'О проекте', to: '/about' },
    ],
)
</script>

<style scoped lang="postcss">
.site-footer {
  @apply w-full mt-auto text-sm;
  background-color: var(--bg-card);
  color: var(--text-secondary);
  border-top: 1px solid var(--bg-card-border);
}

.site-footer__inner {
  @apply py-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between;
}

.site-footer__copy {
  @apply text-center sm:text-left;
}

.site-footer__brand {
  @apply font-medium rounded focus:outline-none;
  color: var(--brand);

  &:focus-visible {
    box-shadow: 0 0 0 2px var(--accent);
  }
}

.site-footer__links {
  @apply flex justify-center gap-4;
}

.site-footer__link {
  @apply rounded px-1 py-0.5 focus:outline-none;
  color: var(--text-secondary);
  transition: color 0.2s ease;

  &:hover {
    color: var(--text-primary);
  }
  &:focus-visible {
    box-shadow: 0 0 0 2px var(--accent);
  }
}

.site-footer__tech {
  @apply text-xs text-center sm:text-right;
  color: var(--text-tertiary);
}
</style>
