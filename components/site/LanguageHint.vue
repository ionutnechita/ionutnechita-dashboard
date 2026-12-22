<script setup lang="ts">
// Tells a visitor whose browser prefers another of the site's languages that
// the page is there too, in that language. Never moves them by itself: the
// address they opened, and what search engines see, stay as they are.
import { computed, onMounted, ref, watch } from 'vue'
import { X } from 'lucide-vue-next'

const STORAGE_KEY = 'languageHint'

// In the language offered, not the page's: the only texts outside
// i18n/locales, since the page has only its own language's messages.
const OFFER: Record<string, { text: string, action: string, close: string, region: string }> = {
  ro: { text: 'Pagina există și în română.', action: 'Citește în română', close: 'Închide', region: 'Limba' },
  en: { text: 'This page is also in English.', action: 'Read in English', close: 'Close', region: 'Language' },
  de: { text: 'Diese Seite gibt es auch auf Deutsch.', action: 'Auf Deutsch lesen', close: 'Schließen', region: 'Sprache' },
}

const { locale, locales } = useI18n()
const switchLocalePath = useSwitchLocalePath()

// Set in the browser only, so the server's page and the first render agree.
const preferred = ref<string | null>(null)
const dismissed = ref(true)

const remember = (): void => {
  dismissed.value = true
  try {
    localStorage.setItem(STORAGE_KEY, 'closed')
  }
  catch {
    // Storage can be blocked: the hint goes away for this visit only.
  }
}

onMounted(() => {
  const codes: string[] = locales.value.map(item => item.code)
  // The first of the browser's languages the site has; "de-AT" counts as "de".
  preferred.value = navigator.languages
    .map(language => language.toLowerCase().split('-')[0]!)
    .find(code => codes.includes(code)) ?? null
  try {
    dismissed.value = localStorage.getItem(STORAGE_KEY) === 'closed'
  }
  catch {
    dismissed.value = false
  }
})

// Reading the site in that language once, from the hint or the header, is
// an answer: the hint does not come back when the visitor returns to another.
watch([locale, preferred], ([current, wanted]) => {
  if (wanted && current === wanted && !dismissed.value) remember()
})

const offer = computed(() => {
  const code = preferred.value
  if (dismissed.value || !code || code === locale.value) return null
  const language = locales.value.find(item => item.code === code)
  return { code, language: language?.language ?? code, to: switchLocalePath(code as typeof locale.value), ...OFFER[code]! }
})
</script>

<template>
  <Transition name="language-hint">
    <aside
      v-if="offer"
      class="language-hint"
      :lang="offer.language"
      :aria-label="offer.region"
    >
      <p class="text-sm text-site-strong">
        {{ offer.text }}
      </p>
      <div class="flex items-center gap-1">
        <NuxtLink
          :to="offer.to"
          :hreflang="offer.code"
          class="language-hint-action"
          @click="remember"
        >
          {{ offer.action }}
        </NuxtLink>
        <button
          type="button"
          class="language-hint-close"
          :aria-label="offer.close"
          :title="offer.close"
          @click="remember"
        >
          <X class="size-4" aria-hidden="true" />
        </button>
      </div>
    </aside>
  </Transition>
</template>

<style scoped>
.language-hint {
  position: fixed;
  right: 1rem;
  bottom: 1rem;
  z-index: 40;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  max-width: calc(100vw - 2rem);
  padding: 0.75rem 0.75rem 0.75rem 1rem;
  border: 1px solid var(--site-line-strong);
  border-radius: 0.75rem;
  background: var(--site-bg);
  box-shadow: var(--site-shadow);
}

.language-hint-action {
  padding: 0.375rem 0.75rem;
  border-radius: 0.5rem;
  background: #f97316;
  color: #0f172a;
  font-size: 0.875rem;
  font-weight: 600;
  white-space: nowrap;
}

.language-hint-action:hover {
  background: #ea580c;
}

.language-hint-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 0.5rem;
  color: var(--site-muted);
}

.language-hint-close:hover {
  background: var(--site-sunken);
  color: var(--site-strong);
}

/* On a phone, a full-width bar above the bottom edge. */
@media (max-width: 639px) {
  .language-hint {
    left: 0.75rem;
    right: 0.75rem;
    bottom: 0.75rem;
    max-width: none;
  }
}

.language-hint-enter-active,
.language-hint-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.language-hint-enter-from,
.language-hint-leave-to {
  opacity: 0;
  transform: translateY(0.5rem);
}

@media (prefers-reduced-motion: reduce) {
  .language-hint-enter-active,
  .language-hint-leave-active {
    transition: none;
  }
}

@media (forced-colors: active) {
  .language-hint {
    border-color: CanvasText;
  }

  .language-hint-action {
    border: 1px solid ButtonText;
  }
}

@media print {
  .language-hint {
    display: none;
  }
}
</style>
