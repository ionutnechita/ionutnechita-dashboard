<script setup lang="ts">
defineOptions({ name: "SectionHeading" });

// The title, an optional lead (prop or default slot) and the accent rule that
// every section of the home page opens with.
defineProps<{ title: string; lead?: string }>();
</script>

<template>
  <div class="section-heading" data-reveal="up">
    <h2 class="text-3xl md:text-4xl font-bold tracking-tight">
      <span class="text-brand-gradient">{{ title }}</span>
    </h2>
    <p v-if="lead || $slots.default" class="lead">
      <slot>{{ lead }}</slot>
    </p>
    <div class="rule" aria-hidden="true" />
  </div>
</template>

<style scoped>
.section-heading {
  text-align: center;
  margin-bottom: clamp(2.5rem, 6vw, 4rem);
}

.lead {
  margin: 1rem auto 0;
  max-width: 42rem;
  color: var(--color-slate-400);
  text-wrap: pretty;
}

.rule {
  width: 5rem;
  height: 0.25rem;
  margin: 1.5rem auto 0;
  border-radius: 9999px;
  background: linear-gradient(90deg, var(--color-brand-500), var(--color-brand-300));
}
</style>
