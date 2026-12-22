<script setup lang="ts">
const { t } = useI18n();
const title = computed(() => t("privacy.title"));
const description = computed(() => t("privacy.description"));

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogType: "website",
});

// Each part of the policy: privacy.<part>Title and privacy.<part>.
const PARTS = ["auth", "cloudflare", "theme", "contact", "rights"] as const;

const localePath = useLocalePath();
</script>

<template>
  <div class="bg-site text-site-fg">
    <article class="mx-auto max-w-3xl px-6 py-16">
      <h1 class="mb-6 text-3xl font-bold tracking-tight text-site-strong">
        {{ t("privacy.title") }}
      </h1>
      <p class="mb-8">
        {{ t("privacy.intro") }}
      </p>

      <section v-for="part in PARTS" :key="part" class="mb-8">
        <h2 class="mb-2 text-xl font-semibold text-site-strong">{{ t(`privacy.${part}Title`) }}</h2>
        <p>{{ t(`privacy.${part}`) }}</p>
      </section>

      <NuxtLink :to="localePath('/')" class="font-medium text-site-accent underline-offset-4 hover:underline">
        {{ t("privacy.back") }}
      </NuxtLink>
    </article>
  </div>
</template>
