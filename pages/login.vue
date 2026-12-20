<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Loader2 } from 'lucide-vue-next'
import { Button } from '~/components/ui/button'
import { safeRedirect } from '~/utils/safeRedirect'

const CLERK_TIMEOUT_MS = 8000

useSeoMeta({ title: 'Autentificare', robots: 'noindex, nofollow' })

const route = useRoute()
const { isLoaded, isSignedIn } = useAuth()

// Computed: the page stays mounted when only the query changes.
const target = computed(() => safeRedirect(route.query.redirect))
const signUpUrl = computed(() => `/sign-up?redirect=${encodeURIComponent(target.value)}`)

// Stays true once set: Clerk briefly reports "not loaded" while it activates the
// session, and removing the form then would interrupt the sign-in.
const formReady = ref(false)
const timedOut = ref(false)

const view = computed(() => {
  if (isSignedIn.value) return 'redirecting'
  if (formReady.value) return 'form'
  return timedOut.value ? 'error' : 'loading'
})

watch(isLoaded, (loaded) => {
  if (loaded) formReady.value = true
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
  <div class="flex min-h-screen items-center justify-center p-4 sm:p-8">
    <div
      v-if="view === 'redirecting'"
      class="flex items-center gap-3 text-xl font-medium"
      role="status"
    >
      <Loader2 class="size-5 animate-spin" aria-hidden="true" />
      Te redirecționăm...
    </div>

    <div v-else class="w-full max-w-[400px] overflow-hidden rounded-lg shadow-md">
      <div class="px-6 pt-6 pb-4 text-center sm:px-8 sm:pt-8">
        <h1 class="mb-2 text-[1.75rem] font-bold">Autentificare</h1>
        <p class="text-sm text-muted-foreground">Bine ai revenit! Intră în contul tău.</p>
      </div>

      <div
        v-if="view === 'loading'"
        class="flex flex-col items-center gap-4 px-6 py-12 text-sm"
        role="status"
      >
        <Loader2 class="size-10 animate-spin text-primary" aria-hidden="true" />
        Se încarcă formularul...
      </div>

      <div
        v-else-if="view === 'error'"
        class="flex flex-col items-center gap-4 px-6 py-10 text-center text-sm"
        role="alert"
      >
        <p>
          Serviciul de autentificare nu răspunde. Verifică conexiunea la internet sau
          extensiile care blochează scripturi, apoi încearcă din nou.
        </p>
        <Button @click="retry">Încearcă din nou</Button>
        <NuxtLink to="/" class="text-muted-foreground underline-offset-4 hover:underline">
          Înapoi la prima pagină
        </NuxtLink>
      </div>

      <SignIn
        v-else
        :sign-up-url="signUpUrl"
        :force-redirect-url="target"
        :sign-up-force-redirect-url="target"
      />
    </div>
  </div>
</template>
