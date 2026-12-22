<script setup lang="ts">
import { computed, inject, ref, type Ref } from 'vue'
import { Loader2, LogOut, Moon, Sun } from 'lucide-vue-next'
import AppSidebar from '~/components/AppSidebar.vue'
import { Avatar, AvatarFallback, AvatarImage } from '~/components/ui/avatar'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '~/components/ui/breadcrumb'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import { Separator } from '~/components/ui/separator'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '~/components/ui/sidebar'
import { useBrowserInfo } from '~/composables/useBrowserInfo'

definePageMeta({ middleware: ['auth'] })
useSeoMeta({ title: 'Cont', robots: 'noindex, nofollow' })

const isDark = inject<Ref<boolean>>('isDarkMode', ref(true))
const toggleTheme = inject<() => void>('toggleDarkMode', () => {})
// The organization switcher below is a Clerk form: Romanian, in the site's colours.
useClerkLook()

const { user, isLoaded } = useUser()
const { signOut, failed: signOutFailed } = useSignOut()
const { organization, membership, isLoaded: isOrgLoaded } = useOrganization()
const { name: browserName, version: browserVersion, platform } = useBrowserInfo()

const email = computed(() => user.value?.primaryEmailAddress?.emailAddress ?? '')
const displayName = computed(() =>
  user.value?.fullName || user.value?.username || email.value.split('@')[0] || 'Utilizator')

const ROLE_LABELS: Record<string, string> = {
  'org:admin': 'Administrator',
  'org:member': 'Membru',
}
const roleLabel = computed(() => {
  const role = membership.value?.role
  return role ? ROLE_LABELS[role] ?? membership.value?.roleName ?? role : 'necunoscut'
})

const getInitials = (value: string): string =>
  value.trim().split(/\s+/).slice(0, 2).map(word => word.charAt(0)).join('').toUpperCase()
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
                <BreadcrumbItem class="hidden md:block">
                  <BreadcrumbLink as-child>
                    <NuxtLink :to="localePath('/dashboard')">Panou</NuxtLink>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator class="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage>Cont</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>

        <div class="flex flex-col gap-6 p-6">
          <div class="flex flex-col gap-2">
            <h1 class="text-3xl font-bold tracking-tight">Cont</h1>
            <p class="text-muted-foreground">Datele contului tău și organizația activă.</p>
          </div>

          <div v-if="!isLoaded" class="flex h-[50vh] w-full items-center justify-center" role="status">
            <Loader2 class="h-8 w-8 animate-spin text-primary" aria-hidden="true" />
            <span class="sr-only">Se încarcă...</span>
          </div>

          <div v-else-if="!user" class="space-y-4">
            <p>Nu ești autentificat.</p>
            <Button as-child>
              <NuxtLink :to="{ path: localePath('/login'), query: { redirect: localePath('/account') } }">Autentificare</NuxtLink>
            </Button>
          </div>

          <div v-else class="grid gap-6">
            <Card>
              <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
                <div>
                  <CardTitle>Profil</CardTitle>
                  <CardDescription>Datele tale personale</CardDescription>
                </div>
                <div class="flex flex-col items-end gap-2">
                  <Button variant="destructive" @click="signOut">
                    <LogOut aria-hidden="true" />
                    Deconectare
                  </Button>
                  <p v-if="signOutFailed" class="text-right text-sm text-destructive" role="alert">
                    Deconectarea nu a reușit. Încearcă din nou.
                  </p>
                </div>
              </CardHeader>
              <CardContent>
                <div class="flex items-center gap-6 sm:gap-8">
                  <Avatar class="size-20 border-4 border-primary sm:size-24">
                    <AvatarImage :src="user.imageUrl" alt="" class="object-cover" />
                    <AvatarFallback class="text-xl font-bold sm:text-2xl">
                      {{ getInitials(displayName) }}
                    </AvatarFallback>
                  </Avatar>
                  <div class="min-w-0 space-y-1">
                    <h3 class="text-xl font-bold">{{ displayName }}</h3>
                    <p class="break-all text-muted-foreground">{{ email || 'Fără adresă de email' }}</p>
                    <p class="font-mono text-xs break-all text-muted-foreground select-all">{{ user.id }}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Organizație</CardTitle>
                <CardDescription>Organizația activă și rolul tău</CardDescription>
              </CardHeader>
              <CardContent>
                <div class="mb-6 rounded-lg border bg-card/50 p-4">
                  <p v-if="!isOrgLoaded" class="text-sm text-muted-foreground">Se încarcă...</p>
                  <div v-else-if="organization" class="flex items-center gap-4">
                    <Avatar class="size-12 rounded-md border-2 border-primary/40">
                      <AvatarImage :src="organization.imageUrl" alt="" class="object-cover" />
                      <AvatarFallback class="rounded-md font-bold">
                        {{ getInitials(organization.name) }}
                      </AvatarFallback>
                    </Avatar>
                    <div class="space-y-1">
                      <h3 class="text-base font-semibold">{{ organization.name }}</h3>
                      <p class="text-sm text-muted-foreground">Rol: {{ roleLabel }}</p>
                    </div>
                  </div>
                  <p v-else class="text-sm text-muted-foreground">Nicio organizație activă.</p>
                </div>

                <div class="rounded-lg border bg-card/40 p-4">
                  <p class="mb-3 text-sm">Schimbă organizația:</p>
                  <OrganizationSwitcher :after-create-organization-url="localePath('/account')" :after-leave-organization-url="localePath('/account')" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Informații personale</CardTitle>
                <CardDescription>Detaliile contului și adresele de email</CardDescription>
              </CardHeader>
              <CardContent>
                <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div class="rounded-lg border bg-card/40 p-4">
                    <p class="mb-1 text-sm text-muted-foreground">Nume de utilizator</p>
                    <p class="font-medium">{{ user.username || 'Nesetat' }}</p>
                  </div>
                  <div class="rounded-lg border bg-card/40 p-4">
                    <p class="mb-1 text-sm text-muted-foreground">Prenume</p>
                    <p class="font-medium">{{ user.firstName || 'Nesetat' }}</p>
                  </div>
                  <div class="rounded-lg border bg-card/40 p-4">
                    <p class="mb-1 text-sm text-muted-foreground">Nume de familie</p>
                    <p class="font-medium">{{ user.lastName || 'Nesetat' }}</p>
                  </div>
                  <div class="rounded-lg border bg-card/40 p-4 md:col-span-2">
                    <p class="mb-2 text-sm text-muted-foreground">Adrese de email</p>
                    <p v-if="!user.emailAddresses.length" class="font-medium">Nicio adresă</p>
                    <ul v-else class="space-y-2">
                      <li
                        v-for="address in user.emailAddresses"
                        :key="address.id"
                        class="flex flex-wrap items-center justify-between gap-2 border-b border-border/40 pb-2 last:border-0 last:pb-0"
                      >
                        <span class="font-medium break-all">{{ address.emailAddress }}</span>
                        <div class="flex gap-2">
                          <span
                            v-if="address.id === user.primaryEmailAddressId"
                            class="rounded-full bg-primary/10 px-2 py-1 text-xs font-medium text-primary"
                          >Principală</span>
                          <span
                            v-if="address.verification?.status === 'verified'"
                            class="rounded-full bg-green-500/10 px-2 py-1 text-xs font-medium text-green-700 dark:text-green-400"
                          >Verificată</span>
                        </div>
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Dispozitiv</CardTitle>
                <CardDescription>Browserul, platforma și tema</CardDescription>
              </CardHeader>
              <CardContent>
                <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div class="rounded-lg border bg-card/40 p-4">
                    <p class="mb-1 text-sm text-muted-foreground">Browser</p>
                    <p class="font-medium">{{ browserName }} {{ browserVersion }}</p>
                  </div>
                  <div class="rounded-lg border bg-card/40 p-4">
                    <p class="mb-1 text-sm text-muted-foreground">Platformă</p>
                    <p class="font-medium">{{ platform }}</p>
                  </div>
                  <div class="rounded-lg border bg-card/40 p-4">
                    <p class="mb-1 text-sm text-muted-foreground">Temă</p>
                    <!-- Wraps rather than overflow its box on a narrow phone. -->
                    <Button variant="outline" class="mt-1 h-auto min-h-9 max-w-full whitespace-normal py-2 text-left" @click="toggleTheme">
                      <component :is="isDark ? Sun : Moon" aria-hidden="true" />
                      {{ isDark ? 'Treci la tema luminoasă' : 'Treci la tema întunecată' }}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  </div>
</template>
