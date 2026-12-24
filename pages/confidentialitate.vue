<script setup lang="ts">
import { profile } from "#shared/content";

// Change it with the text: the date the policy last changed.
const UPDATED = "2026-12-22";

const { t, locale, locales } = useI18n();
const updated = computed(() => {
  const language = locales.value.find(item => item.code === locale.value)?.language ?? "ro-RO";
  return new Intl.DateTimeFormat(language, { dateStyle: "long", timeZone: "UTC" }).format(new Date(UPDATED));
});
const title = computed(() => t("privacy.title"));
const description = computed(() => t("privacy.description"));

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogType: "website",
});

// Each part of the policy: privacy.<part>Title and privacy.<part>. The
// rights come last, with the address to write to.
const PARTS = ["auth", "cloudflare", "theme", "contact"] as const;

const localePath = useLocalePath();
</script>

<template>
  <div class="bg-site text-site-fg">
    <article class="mx-auto max-w-3xl px-6 py-16">
      <h1 class="mb-6 text-3xl font-bold tracking-tight text-site-strong hyphens-auto break-words">
        {{ t("privacy.title") }}
      </h1>
      <p class="mb-6 text-sm text-site-muted">
        {{ t("privacy.updated") }} <time :datetime="UPDATED">{{ updated }}</time>
      </p>
      <p class="mb-8">
        {{ t("privacy.intro") }}
      </p>

      <section v-for="part in PARTS" :key="part" class="mb-8">
        <h2 class="mb-2 text-xl font-semibold text-site-strong">{{ t(`privacy.${part}Title`) }}</h2>
        <p>{{ t(`privacy.${part}`) }}</p>
      </section>

      <section class="mb-8">
        <h2 class="mb-2 text-xl font-semibold text-site-strong">{{ t("privacy.rightsTitle") }}</h2>
        <p>
          {{ t("privacy.rights") }}
          <a :href="`mailto:${profile.email}`" class="break-all font-medium text-site-accent underline underline-offset-4">{{ profile.email }}</a>.
        </p>
      </section>

      <NuxtLink :to="localePath('/')" class="inline-flex min-h-6 items-center font-medium text-site-accent underline-offset-4 hover:underline">
        {{ t("privacy.back") }}
      </NuxtLink>
    </article>
  </div>
</template>
