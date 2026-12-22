<script setup lang="ts">
import { computed } from 'vue'
import { BadgeCheck, ChevronsUpDown, Loader2, LogIn, LogOut } from 'lucide-vue-next'
import { Avatar, AvatarFallback, AvatarImage } from '~/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu'
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '~/components/ui/sidebar'

const { isMobile } = useSidebar()
const { user, isLoaded } = useUser()

const { t } = useI18n()
const email = computed(() => user.value?.primaryEmailAddress?.emailAddress ?? '')
const name = computed(() =>
  user.value?.fullName
  || user.value?.firstName
  || user.value?.username
  || email.value.split('@')[0]
  || t('sidebar.user'),
)
const initials = computed(() => {
  const [first = '', second = ''] = name.value.trim().split(/\s+/)
  return (second ? first.charAt(0) + second.charAt(0) : first.slice(0, 2)).toUpperCase()
})

const { signOut, failed: signOutFailed } = useSignOut()
const localePath = useLocalePath()
</script>

<template>
  <SidebarMenu>
    <SidebarMenuItem>
      <DropdownMenu v-if="user">
        <DropdownMenuTrigger as-child>
          <SidebarMenuButton
            size="lg"
            class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
          >
            <Avatar class="h-8 w-8 rounded-lg">
              <AvatarImage :src="user.imageUrl" alt="" />
              <AvatarFallback class="rounded-lg">{{ initials }}</AvatarFallback>
            </Avatar>
            <div class="grid flex-1 text-left text-sm leading-tight">
              <span class="truncate font-medium">{{ name }}</span>
              <span class="truncate text-xs">{{ email }}</span>
            </div>
            <ChevronsUpDown class="ml-auto size-4" aria-hidden="true" />
          </SidebarMenuButton>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          class="w-(--reka-dropdown-menu-trigger-width) min-w-56 rounded-lg"
          :side="isMobile ? 'bottom' : 'right'"
          align="end"
          :side-offset="4"
        >
          <DropdownMenuLabel class="grid px-2 py-1.5 text-left text-sm leading-tight font-normal">
            <span class="truncate font-semibold">{{ name }}</span>
            <span class="truncate text-xs">{{ email }}</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem as-child>
            <NuxtLink :to="localePath('/account')">
              <BadgeCheck aria-hidden="true" />
              {{ t('sidebar.account') }}
            </NuxtLink>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem @select="signOut">
            <LogOut aria-hidden="true" />
            {{ t('nav.signOut') }}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <SidebarMenuButton v-else-if="isLoaded" as-child tooltip="Autentificare">
        <NuxtLink :to="{ path: localePath('/login'), query: { redirect: $route.fullPath } }">
          <LogIn aria-hidden="true" />
          <span>{{ t('nav.signIn') }}</span>
        </NuxtLink>
      </SidebarMenuButton>

      <div v-else class="flex items-center gap-2 p-2 text-xs" role="status">
        <Loader2 class="size-4 shrink-0 animate-spin" aria-hidden="true" />
        <span class="truncate group-data-[collapsible=icon]:sr-only">{{ t('sidebar.loadingUser') }}</span>
      </div>

      <p v-if="signOutFailed" class="px-2 pt-1 text-xs" role="alert">
        {{ t('nav.signOutFailed') }}
      </p>
    </SidebarMenuItem>
  </SidebarMenu>
</template>
