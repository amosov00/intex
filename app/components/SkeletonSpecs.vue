<template>
  <section class="specs">
    <h2 class="title">Характеристики</h2>
    <ul class="list">
      <li v-for="i in 6" :key="i" class="line shimmer" />
    </ul>
  </section>
</template>

<script setup lang="ts"></script>

<style scoped lang="postcss">
.title {
  @apply text-lg font-semibold mb-2;
  color: var(--text-primary);
}
.list {
  @apply space-y-2;
}
.line {
  @apply h-4 rounded;
  background: color-mix(in oklab, var(--text-tertiary) 20%, transparent);
}
.shimmer {
  position: relative;
  overflow: hidden;
}
.shimmer::after {
  content: '';
  position: absolute;
  inset: 0;
  transform: translateX(-100%);
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.16), transparent);
  animation: shimmer 1.2s infinite;
}
@keyframes shimmer {
  100% {
    transform: translateX(100%);
  }
}
</style>
