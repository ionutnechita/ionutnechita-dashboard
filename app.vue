<template>
  <ThemeProvider>
    <NuxtRouteAnnouncer />
    <div class="min-h-screen bg-background text-foreground transition-colors duration-300">
      <NuxtLayout>
        <NuxtPage />
      </NuxtLayout>
    </div>
  </ThemeProvider>
</template>

<script setup lang="ts">
useLanguageHead({ seo: true })
// What a page without its own says, in its language.
const { t } = useI18n()
useSeoMeta({ title: () => t('nav.home'), description: () => t('site.description') })
</script>
