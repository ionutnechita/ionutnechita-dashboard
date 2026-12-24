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
const { t } = useI18n()
useSeoMeta({ title: () => t('account.title'), robots: 'noindex, nofollow' })

const isDark = inject<Ref<boolean>>('isDarkMode', ref(true))
const toggleTheme = inject<() => void>('toggleDarkMode', () => {})
// The organization switcher below is a Clerk form: in the page's language and the site's colours.
useClerkLook()

const { user, isLoaded } = useUser()
const { signOut, failed: signOutFailed } = useSignOut()
const { organization, membership, isLoaded: isOrgLoaded } = useOrganization()
// The card is for an account in an organization: a personal one has nothing to show there.
const hasOrganizations = computed(() => !!organization.value || (user.value?.organizationMemberships?.length ?? 0) > 0)
const { name: browserName, version: browserVersion, platform } = useBrowserInfo()

const email = computed(() => user.value?.primaryEmailAddress?.emailAddress ?? '')
const displayName = computed(() =>
  user.value?.fullName || user.value?.username || email.value.split('@')[0] || t('sidebar.user'))

const ROLE_LABELS: Record<string, string> = {
  'org:admin': 'account.admin',
  'org:member': 'account.member',
}
const roleLabel = computed(() => {
  const role = membership.value?.role
  if (!role) return t('account.unknownRole')
  const label = ROLE_LABELS[role]
  return label ? t(label) : membership.value?.roleName ?? role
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
                    <NuxtLink :to="localePath('/dashboard')">{{ t('sidebar.dashboard') }}</NuxtLink>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator class="hidden md:block" />
                <BreadcrumbItem>
                  <BreadcrumbPage>{{ t('account.title') }}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>

        <div class="flex flex-col gap-6 p-6">
          <div class="flex flex-col gap-2">
            <h1 class="text-3xl font-bold tracking-tight">{{ t('account.title') }}</h1>
            <p class="text-muted-foreground">{{ t('account.lead') }}</p>
          </div>

          <div v-if="!isLoaded" class="flex h-[50vh] w-full items-center justify-center" role="status">
            <Loader2 class="h-8 w-8 animate-spin text-primary" aria-hidden="true" />
            <span class="sr-only">{{ t('account.loading') }}</span>
          </div>

          <div v-else-if="!user" class="space-y-4">
            <p>{{ t('account.signedOut') }}</p>
            <Button as-child>
              <NuxtLink :to="{ path: localePath('/login'), query: { redirect: localePath('/account') } }">{{ t('nav.signIn') }}</NuxtLink>
            </Button>
          </div>

          <div v-else class="grid gap-6">
            <Card>
              <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
                <div>
                  <CardTitle>{{ t('account.profile') }}</CardTitle>
                  <CardDescription>{{ t('account.profileLead') }}</CardDescription>
                </div>
                <div class="flex flex-col items-end gap-2">
                  <Button variant="destructive" @click="signOut">
                    <LogOut aria-hidden="true" />
                    {{ t('nav.signOut') }}
                  </Button>
                  <p v-if="signOutFailed" class="text-right text-sm text-destructive" role="alert">
                    {{ t('nav.signOutFailed') }}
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
                    <p class="break-all text-muted-foreground">{{ email || t('account.noEmail') }}</p>
                    <p class="font-mono text-xs break-all text-muted-foreground select-all">{{ user.id }}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card v-if="hasOrganizations">
              <CardHeader>
                <CardTitle>{{ t('account.organization') }}</CardTitle>
                <CardDescription>{{ t('account.organizationLead') }}</CardDescription>
              </CardHeader>
              <CardContent>
                <div class="mb-6 rounded-lg border bg-card/50 p-4">
                  <p v-if="!isOrgLoaded" class="text-sm text-muted-foreground">{{ t('account.loading') }}</p>
                  <div v-else-if="organization" class="flex items-center gap-4">
                    <Avatar class="size-12 rounded-md border-2 border-primary/40">
                      <AvatarImage :src="organization.imageUrl" alt="" class="object-cover" />
                      <AvatarFallback class="rounded-md font-bold">
                        {{ getInitials(organization.name) }}
                      </AvatarFallback>
                    </Avatar>
                    <div class="space-y-1">
                      <h3 class="text-base font-semibold">{{ organization.name }}</h3>
                      <p class="text-sm text-muted-foreground">{{ t('account.role') }} {{ roleLabel }}</p>
                    </div>
                  </div>
                  <p v-else class="text-sm text-muted-foreground">{{ t('account.noOrganization') }}</p>
                </div>

                <div class="rounded-lg border bg-card/40 p-4">
                  <p class="mb-3 text-sm">{{ t('account.switchOrganization') }}</p>
                  <OrganizationSwitcher :after-create-organization-url="localePath('/account')" :after-leave-organization-url="localePath('/account')" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{{ t('account.personal') }}</CardTitle>
                <CardDescription>{{ t('account.personalLead') }}</CardDescription>
              </CardHeader>
              <CardContent>
                <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div class="rounded-lg border bg-card/40 p-4">
                    <p class="mb-1 text-sm text-muted-foreground">{{ t('account.username') }}</p>
                    <p class="font-medium">{{ user.username || t('account.notSet') }}</p>
                  </div>
                  <div class="rounded-lg border bg-card/40 p-4">
                    <p class="mb-1 text-sm text-muted-foreground">{{ t('account.firstName') }}</p>
                    <p class="font-medium">{{ user.firstName || t('account.notSet') }}</p>
                  </div>
                  <div class="rounded-lg border bg-card/40 p-4">
                    <p class="mb-1 text-sm text-muted-foreground">{{ t('account.lastName') }}</p>
                    <p class="font-medium">{{ user.lastName || t('account.notSet') }}</p>
                  </div>
                  <div class="rounded-lg border bg-card/40 p-4 md:col-span-3">
                    <p class="mb-2 text-sm text-muted-foreground">{{ t('account.emails') }}</p>
                    <p v-if="!user.emailAddresses.length" class="font-medium">{{ t('account.noAddress') }}</p>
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
                          >{{ t('account.primary') }}</span>
                          <span
                            v-if="address.verification?.status === 'verified'"
                            class="rounded-full bg-green-500/10 px-2 py-1 text-xs font-medium text-green-700 dark:text-green-400"
                          >{{ t('account.verified') }}</span>
                        </div>
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{{ t('account.device') }}</CardTitle>
                <CardDescription>{{ t('account.deviceLead') }}</CardDescription>
              </CardHeader>
              <CardContent>
                <div class="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div class="rounded-lg border bg-card/40 p-4">
                    <p class="mb-1 text-sm text-muted-foreground">{{ t('account.browser') }}</p>
                    <p class="font-medium">{{ browserName ? `${browserName} ${browserVersion}` : t('account.unknown') }}</p>
                  </div>
                  <div class="rounded-lg border bg-card/40 p-4">
                    <p class="mb-1 text-sm text-muted-foreground">{{ t('account.platform') }}</p>
                    <p class="font-medium">{{ platform || t('account.unknown') }}</p>
                  </div>
                  <div class="rounded-lg border bg-card/40 p-4">
                    <p class="mb-1 text-sm text-muted-foreground">{{ t('account.theme') }}</p>
                    <!-- Wraps rather than overflow its box on a narrow phone. -->
                    <Button variant="outline" class="mt-1 h-auto min-h-9 max-w-full whitespace-normal py-2 text-left" @click="toggleTheme">
                      <component :is="isDark ? Sun : Moon" aria-hidden="true" />
                      {{ isDark ? t('account.toLight') : t('account.toDark') }}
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
