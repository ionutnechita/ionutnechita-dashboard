<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { clearError } from '#app'
import type { NuxtError } from '#app'
import Logo from '~/components/Logo.vue'

// The language of the address asked for, on <html>.
useLanguageHead({ seo: false })

// Rendered outside the layout. The theme class is set by the head script, from
// the same stored choice as on every other page, so this page only reads it.
const props = defineProps<{ error?: NuxtError }>()

const statusCode = computed(() => props.error?.statusCode || 404)

const TEXT: Record<number, { title: string, description: string }> = {
  401: { title: 'Autentificare necesară', description: 'Trebuie să te autentifici pentru a accesa această resursă.' },
  403: { title: 'Acces interzis', description: 'Nu ai permisiunea de a accesa această resursă.' },
  404: { title: 'Pagina nu a fost găsită', description: 'Pagina căutată a fost mutată, ștearsă sau nu este disponibilă momentan.' },
  500: { title: 'Eroare internă', description: 'Serverul a întâmpinat o eroare internă și nu a putut procesa cererea.' },
}
const text = computed(() => TEXT[statusCode.value] ?? {
  title: 'A apărut o eroare',
  description: 'A apărut o eroare la procesarea cererii. Încearcă din nou mai târziu.',
})

// "Back" only when there is a page to go back to.
const canGoBack = ref(false)
onMounted(() => {
  canGoBack.value = window.history.length > 1
})

const goHome = () => clearError({ redirect: '/' })
const goBack = () => window.history.back()

// The browser's bar in the page's colour, as ThemeProvider does elsewhere.
const dark = ref(true)
onMounted(() => {
  dark.value = document.documentElement.classList.contains('dark')
})

useHead({
  title: () => `Eroare ${statusCode.value}`,
  meta: [{ name: 'theme-color', content: () => (dark.value ? '#020617' : '#f8fafc') }],
})
</script>

<template>
  <main class="error-page">
    <a href="/" class="error-brand" aria-label="Ionut Nechita, pagina principală" @click.prevent="goHome">
      <Logo />
    </a>

    <div class="error-content">
      <p class="error-code text-brand-gradient" aria-hidden="true">
        {{ statusCode }}
      </p>
      <h1 class="error-title">
        {{ text.title }}
      </h1>
      <p class="error-description">
        {{ text.description }}
      </p>

      <div class="error-actions">
        <button type="button" class="error-button primary" @click="goHome">
          Înapoi la pagina principală
        </button>
        <button v-if="canGoBack" type="button" class="error-button secondary" @click="goBack">
          Pagina anterioară
        </button>
      </div>
      <p class="sr-only">
        Cod de eroare {{ statusCode }}.
      </p>
    </div>
  </main>
</template>

<style scoped>
.error-page {
  position: relative;
  display: flex;
  min-height: 100svh;
  align-items: center;
  justify-content: center;
  padding: 6rem 1.5rem;
  overflow: hidden;
  background-color: var(--site-bg);
  background-image: radial-gradient(circle at 50% 0%, rgb(249 115 22 / 0.12) 0%, transparent 55%);
  color: var(--site-fg);
}

.error-brand {
  position: absolute;
  top: 0.75rem;
  left: 1.5rem;
  border-radius: 0.5rem;
}

.error-content {
  max-width: 32rem;
  text-align: center;
  animation: rise 0.5s var(--ease-out-soft) both;
}

.error-code {
  font-size: clamp(5rem, 18vw, 8rem);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.04em;
}

.error-title {
  margin-top: 1rem;
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--site-strong);
}

.error-description {
  margin-top: 0.75rem;
  color: var(--site-muted);
  text-wrap: pretty;
}

.error-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
  margin-top: 2rem;
}

.error-button {
  padding: 0.75rem 1.5rem;
  border-radius: 0.375rem;
  font-weight: 500;
  cursor: pointer;
  transition:
    transform 0.25s var(--ease-out-soft),
    background-color 0.25s var(--ease-out-soft),
    border-color 0.25s var(--ease-out-soft),
    color 0.25s var(--ease-out-soft);
}

.error-button:hover {
  transform: translateY(-2px);
}

.error-button.primary {
  background-color: var(--color-brand-500);
  color: #0f172a;
  box-shadow: 0 10px 20px -10px rgb(249 115 22 / 0.6);
}

.error-button.primary:hover {
  background-color: var(--color-brand-400);
}

.error-button.secondary {
  border: 1px solid var(--site-line-strong);
  color: var(--site-fg);
}

.error-button.secondary:hover {
  border-color: var(--color-brand-500);
  color: var(--site-accent);
}

@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
}

/* Windows' high contrast mode drops the fill: a border keeps the shape of the button. */
@media (forced-colors: active) {
  .error-button.primary {
    border: 1px solid ButtonText;
  }
}
</style>
