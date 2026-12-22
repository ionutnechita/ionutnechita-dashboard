<script setup lang="ts">
import { computed, watch } from 'vue'
import { useClipboard } from '@vueuse/core'
import { Check, Copy, Loader2, RefreshCw } from 'lucide-vue-next'
import AppSidebar from '~/components/AppSidebar.vue'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from '~/components/ui/breadcrumb'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import { Separator } from '~/components/ui/separator'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '~/components/ui/sidebar'

definePageMeta({ middleware: ['auth'] })
useSeoMeta({ title: 'Panou', robots: 'noindex, nofollow' })

interface BuildInfo {
  version: string
  commit: string
  builtAt: string
}

type IntegrationState = 'ok' | 'degraded' | 'down' | 'unknown'

interface PrivateStatus {
  version: BuildInfo
  uptimeSeconds: number
  memoryMb: number
  integrations: {
    id: string
    name: string
    configured: boolean
    state: IntegrationState
    latencyMs: number | null
  }[]
}

const REQUEST = { lazy: true, server: false } as const
const TIMEOUT_MS = 10_000

const { isLoaded, isSignedIn, userId, getToken } = useAuth()

const {
  data: health,
  status: healthStatus,
  refresh: refreshHealth,
} = useAsyncData('health', () =>
  $fetch<{ status: string }>('/api/health', { timeout: TIMEOUT_MS }), REQUEST)

const {
  data: build,
  status: buildStatus,
  refresh: refreshBuild,
} = useAsyncData('version', () =>
  $fetch<BuildInfo>('/api/version', { timeout: TIMEOUT_MS }), REQUEST)

const {
  data: details,
  status: detailsStatus,
  error: detailsError,
  refresh: refreshDetails,
  clear: clearDetails,
} = useAsyncData('private-status', async () => {
  // A fresh token: the session cookie can expire while the tab sleeps.
  const token = await getToken.value()
  return $fetch<PrivateStatus>('/api/private/status', {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    timeout: TIMEOUT_MS,
  })
}, { ...REQUEST, immediate: false })

// By user, not by isSignedIn: one account must never see what another one loaded.
watch(userId, (id, previousId) => {
  if (previousId) clearDetails()
  if (id) void refreshDetails()
}, { immediate: true })

const healthView = computed(() => {
  if (healthStatus.value === 'error') return 'down'
  if (!health.value) return 'loading'
  return health.value.status === 'ok' ? 'ok' : 'down'
})

const detailsView = computed(() => {
  if (!isLoaded.value) return 'loading'
  if (!isSignedIn.value) return 'signed-out'
  if (detailsStatus.value === 'error') {
    if (detailsError.value?.statusCode === 401) return 'signed-out'
    return detailsError.value?.statusCode === 403 ? 'forbidden' : 'error'
  }
  return details.value ? 'ready' : 'loading'
})

const refreshing = computed(() =>
  [healthStatus.value, buildStatus.value, detailsStatus.value].includes('pending'))

const refreshAll = () => {
  void refreshHealth()
  void refreshBuild()
  if (isSignedIn.value) void refreshDetails()
}

const { copy, copied, isSupported: canCopy } = useClipboard({ legacy: true })

const STATE_LABELS: Record<IntegrationState, { label: string, dot: string }> = {
  ok: { label: 'Funcțional', dot: 'bg-green-500' },
  degraded: { label: 'Degradat', dot: 'bg-yellow-500' },
  down: { label: 'Indisponibil', dot: 'bg-red-500' },
  unknown: { label: 'Neverificat', dot: 'bg-muted-foreground' },
}
const NOT_CONFIGURED = { label: 'Neconfigurat', dot: 'bg-muted-foreground' }

const integrations = computed(() => (details.value?.integrations ?? []).map(item => ({
  ...item,
  ...(item.configured ? STATE_LABELS[item.state] : NOT_CONFIGURED),
})))

const formatDate = (value: string): string => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'necunoscută'
  return new Intl.DateTimeFormat('ro-RO', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

const formatUptime = (seconds: number): string => {
  const minutes = Math.floor(seconds / 60)
  if (minutes < 1) return 'sub un minut'
  const days = Math.floor(minutes / 1440)
  const hours = Math.floor((minutes % 1440) / 60)
  return [
    days && `${days} z`,
    hours && `${hours} h`,
    minutes % 60 && `${minutes % 60} min`,
  ].filter(Boolean).join(' ')
}
const localePath = useLocalePath()
</script>

<template>
  <div class="bg-background">
    <!-- The window less the site's header, so a short page does not scroll. -->
    <SidebarProvider class="min-h-[calc(100svh-4rem)]">
      <AppSidebar />

      <SidebarInset>
        <header
          class="sticky top-16 z-30 flex h-16 shrink-0 items-center border-b bg-background/95 backdrop-blur transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12"
        >
          <div class="flex items-center gap-2 px-4">
            <SidebarTrigger class="-ml-1" />
            <Separator orientation="vertical" class="mr-2 data-[orientation=vertical]:h-4" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbPage>Panou</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>

        <div class="flex flex-col gap-6 p-6">
          <div class="flex flex-wrap items-start justify-between gap-4">
            <div class="flex flex-col gap-2">
              <h1 class="text-3xl font-bold tracking-tight">Panou</h1>
              <p class="text-muted-foreground">Starea reală a platformei, citită de la server.</p>
            </div>
            <Button variant="outline" :disabled="refreshing" @click="refreshAll">
              <RefreshCw :class="{ 'animate-spin': refreshing }" aria-hidden="true" />
              Reîncarcă
            </Button>
          </div>

          <div class="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Server</CardTitle>
                <CardDescription>Răspunsul API-ului public</CardDescription>
              </CardHeader>
              <CardContent aria-live="polite">
                <p v-if="healthView === 'loading'" class="flex items-center gap-2 text-muted-foreground">
                  <Loader2 class="size-4 animate-spin" aria-hidden="true" />
                  Se verifică...
                </p>
                <p v-else-if="healthView === 'ok'" class="flex items-center gap-2 text-2xl font-bold">
                  <span class="size-2.5 rounded-full bg-green-500" aria-hidden="true" />
                  Funcțional
                </p>
                <p v-else class="flex items-center gap-2 text-2xl font-bold">
                  <span class="size-2.5 rounded-full bg-red-500" aria-hidden="true" />
                  Nu răspunde corect
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Versiune</CardTitle>
                <CardDescription>Ce rulează acum pe server</CardDescription>
              </CardHeader>
              <CardContent aria-live="polite">
                <p v-if="buildStatus === 'error'" class="text-sm">Versiunea nu a putut fi citită.</p>
                <dl v-else-if="build" class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                  <dt class="text-muted-foreground">Versiune</dt>
                  <dd class="font-medium">{{ build.version }}</dd>
                  <dt class="text-muted-foreground">Commit</dt>
                  <dd class="font-mono break-all">{{ build.commit }}</dd>
                  <dt class="text-muted-foreground">Data build-ului</dt>
                  <dd>{{ formatDate(build.builtAt) }}</dd>
                </dl>
                <p v-else class="flex items-center gap-2 text-muted-foreground">
                  <Loader2 class="size-4 animate-spin" aria-hidden="true" />
                  Se încarcă...
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Detalii pentru proprietar</CardTitle>
              <CardDescription>Procesul de pe server și integrările</CardDescription>
            </CardHeader>
            <CardContent aria-live="polite">
              <p v-if="detailsView === 'loading'" class="flex items-center gap-2 text-muted-foreground">
                <Loader2 class="size-4 animate-spin" aria-hidden="true" />
                Se încarcă...
              </p>

              <div v-else-if="detailsView === 'signed-out'" class="space-y-4 text-sm">
                <p v-if="isSignedIn">Serverul nu a recunoscut sesiunea ta.</p>
                <p v-else>Sesiunea nu mai este activă. Autentifică-te din nou pentru a vedea detaliile.</p>
                <!-- Clerk still sees a session here, so the login page would send the user straight back. -->
                <Button v-if="isSignedIn" variant="outline" @click="refreshDetails()">Încearcă din nou</Button>
                <Button v-else as-child>
                  <NuxtLink :to="{ path: localePath('/login'), query: { redirect: localePath('/dashboard') } }">Autentificare</NuxtLink>
                </Button>
              </div>

              <div v-else-if="detailsView === 'forbidden'" class="space-y-4 text-sm">
                <p>
                  Contul tău nu are acces la aceste detalii. Dacă site-ul îți aparține, adaugă ID-ul de mai jos
                  în variabila <code class="font-mono">NUXT_OWNER_USER_IDS</code> de pe server, apoi repornește
                  aplicația.
                </p>
                <div v-if="userId" class="flex flex-wrap items-center gap-2">
                  <code class="rounded-md border px-3 py-1.5 font-mono break-all select-all">{{ userId }}</code>
                  <Button v-if="canCopy" variant="outline" size="sm" @click="copy(userId)">
                    <component :is="copied ? Check : Copy" aria-hidden="true" />
                    {{ copied ? 'Copiat' : 'Copiază ID-ul' }}
                  </Button>
                </div>
              </div>

              <div v-else-if="detailsView === 'error'" class="space-y-4 text-sm">
                <p>Detaliile nu au putut fi încărcate.</p>
                <Button variant="outline" @click="refreshDetails()">Încearcă din nou</Button>
              </div>

              <div v-else-if="details" class="space-y-6">
                <dl class="grid gap-4 sm:grid-cols-2">
                  <div>
                    <dt class="text-sm text-muted-foreground">Timp de funcționare</dt>
                    <dd class="text-2xl font-bold">{{ formatUptime(details.uptimeSeconds) }}</dd>
                  </div>
                  <div>
                    <dt class="text-sm text-muted-foreground">Memorie folosită</dt>
                    <dd class="text-2xl font-bold">{{ Math.round(details.memoryMb) }} MB</dd>
                  </div>
                </dl>

                <div>
                  <h3 class="mb-2 text-sm font-medium">Integrări</h3>
                  <p v-if="!integrations.length" class="text-sm text-muted-foreground">
                    Nu există integrări înregistrate.
                  </p>
                  <ul v-else class="divide-y rounded-lg border text-sm">
                    <li
                      v-for="item in integrations"
                      :key="item.id"
                      class="flex items-center justify-between gap-4 px-4 py-3"
                    >
                      <span class="font-medium">{{ item.name }}</span>
                      <span class="flex items-center gap-2">
                        <span v-if="item.configured && item.latencyMs !== null" class="text-muted-foreground">
                          {{ Math.round(item.latencyMs) }} ms
                        </span>
                        <span class="size-2 rounded-full" :class="item.dot" aria-hidden="true" />
                        {{ item.label }}
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </SidebarInset>
    </SidebarProvider>
  </div>
</template>
