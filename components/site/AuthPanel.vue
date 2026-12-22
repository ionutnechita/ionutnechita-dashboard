<script setup lang="ts">
// The frame of the sign-in and sign-up pages: waits for Clerk, says so when it
// does not come, and sends a signed-in visitor on to where they were going.
// The page puts Clerk's form in the slot, which gets the safe target address.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Loader2 } from 'lucide-vue-next'
import { safeRedirect } from '~/utils/safeRedirect'

const props = defineProps<{ title: string }>()
defineSlots<{ default(props: { target: string }): unknown }>()

const CLERK_TIMEOUT_MS = 8000

useSeoMeta({ title: () => props.title, robots: 'noindex, nofollow' })

const route = useRoute()
const { isLoaded, isSignedIn } = useAuth()
const looksReady = useClerkLook()

// Computed: the page stays mounted when only the query changes.
const localePath = useLocalePath()
// Back to the page asked for, else the dashboard in the language of this page.
const target = computed(() => safeRedirect(route.query.redirect, localePath('/dashboard')))

// Stays true once set: Clerk briefly reports "not loaded" while it activates the
// session, and removing the form then would interrupt the sign-in.
const formReady = ref(false)
const timedOut = ref(false)

const view = computed(() => {
  if (isSignedIn.value) return 'redirecting'
  if (formReady.value) return 'form'
  return timedOut.value ? 'error' : 'loading'
})

watch([isLoaded, looksReady], ([loaded, looks]) => {
  if (loaded && looks) formReady.value = true
}, { immediate: true })

watch(isSignedIn, (signedIn) => {
  if (signedIn) void navigateTo(target.value, { replace: true })
}, { immediate: true })

let timer: ReturnType<typeof setTimeout> | undefined
onMounted(() => {
  timer = setTimeout(() => {
    timedOut.value = true
  }, CLERK_TIMEOUT_MS)
})
onBeforeUnmount(() => clearTimeout(timer))

// Clerk loads its script once per page load, so only a reload tries again.
const retry = () => window.location.reload()
</script>

<template>
  <div class="auth-page bg-site text-site-fg">
    <!-- Clerk's form brings its own visible title; this one names the page for screen readers. -->
    <h1 :class="view === 'form' ? 'sr-only' : 'auth-title'">
      {{ title }}
    </h1>

    <div
      v-if="view === 'redirecting'"
      class="auth-state"
      role="status"
    >
      <Loader2 class="size-5 animate-spin text-site-accent" aria-hidden="true" />
      Te redirecționăm...
    </div>

    <div
      v-else-if="view === 'loading'"
      class="auth-state auth-card"
      role="status"
    >
      <Loader2 class="size-8 animate-spin text-site-accent" aria-hidden="true" />
      Se încarcă formularul...
    </div>

    <div
      v-else-if="view === 'error'"
      class="auth-state auth-card flex-col text-center"
      role="alert"
    >
      <p>
        Serviciul de autentificare nu răspunde. Verifică conexiunea la internet sau
        extensiile care blochează scripturi, apoi încearcă din nou.
      </p>
      <button type="button" class="auth-button" @click="retry">
        Încearcă din nou
      </button>
      <NuxtLink :to="localePath('/')" class="auth-link">
        Înapoi la prima pagină
      </NuxtLink>
    </div>

    <div v-else class="auth-form">
      <slot :target="target" />
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.5rem;
  min-height: 100svh;
  padding: 6rem 1rem 3rem;
}

.auth-title {
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--site-strong);
}

.auth-form,
.auth-card {
  width: 100%;
  max-width: 400px;
}

.auth-card {
  padding: 2.5rem 1.5rem;
  border: 1px solid var(--site-line);
  border-radius: 0.5rem;
  background: var(--site-raised);
  box-shadow: var(--site-shadow);
}

.auth-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  font-size: 0.875rem;
}

.auth-button {
  padding: 0.625rem 1.25rem;
  border-radius: 0.375rem;
  background: var(--color-brand-500);
  color: #0f172a;
  font-weight: 500;
  transition: background-color 0.2s var(--ease-out-soft);
}

.auth-button:hover {
  background: var(--color-brand-600);
}

.auth-link {
  color: var(--site-muted);
  text-underline-offset: 4px;
}

.auth-link:hover {
  color: var(--site-accent);
  text-decoration: underline;
}

/* Windows' high contrast mode drops the fill: a border keeps the shape of the button. */
@media (forced-colors: active) {
  .auth-button {
    border: 1px solid ButtonText;
  }
}
</style>
