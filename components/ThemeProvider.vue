<script setup lang="ts">
import { ref, provide, watch, onMounted, onBeforeUnmount } from 'vue'

const THEME_KEY = 'darkMode'

// Default is dark; the head script sets the class before paint, so the
// first server and client render agree and only a stored 'light' changes it.
const isDarkMode = ref<boolean>(true)

const readStored = (): boolean => {
  try {
    return localStorage.getItem(THEME_KEY) !== 'light'
  } catch {
    return true
  }
}

// The --site-bg of each theme, for the browser's bar on phones.
const THEME_COLORS = { dark: '#020617', light: '#f8fafc' } as const

const apply = (dark: boolean): void => {
  document.documentElement.classList.toggle('dark', dark)
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', dark ? THEME_COLORS.dark : THEME_COLORS.light)
}

const toggleDarkMode = (): void => {
  isDarkMode.value = !isDarkMode.value
  try {
    localStorage.setItem(THEME_KEY, isDarkMode.value ? 'dark' : 'light')
  } catch {
    // Storage can be blocked; the theme still changes for this visit.
  }
}

// Keep several open tabs in step.
const onStorage = (event: StorageEvent): void => {
  if (event.key === THEME_KEY) isDarkMode.value = readStored()
}

provide('isDarkMode', isDarkMode)
provide('toggleDarkMode', toggleDarkMode)

watch(isDarkMode, apply)

onMounted(() => {
  isDarkMode.value = readStored()
  apply(isDarkMode.value)
  window.addEventListener('storage', onStorage)
})

onBeforeUnmount(() => {
  window.removeEventListener('storage', onStorage)
})
</script>

<template>
  <slot />
</template>
