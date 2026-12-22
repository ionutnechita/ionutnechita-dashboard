<script setup lang="ts">
import { ChevronRight } from 'lucide-vue-next'
import { Avatar, AvatarFallback, AvatarImage } from '~/components/ui/avatar'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '~/components/ui/sidebar'

defineProps<{
  name: string
  imageUrl?: string
}>()
const localePath = useLocalePath()
</script>

<template>
  <SidebarMenu>
    <SidebarMenuItem>
      <!-- Clerk's organization switcher is on the account page. -->
      <SidebarMenuButton as-child size="lg" class="relative z-50 mt-8">
        <NuxtLink :to="localePath('/account')" title="Schimbă organizația din pagina de cont">
          <Avatar class="size-8 rounded-lg">
            <AvatarImage v-if="imageUrl" :src="imageUrl" alt="" />
            <AvatarFallback class="rounded-lg">{{ name.slice(0, 2).toUpperCase() }}</AvatarFallback>
          </Avatar>
          <div class="grid flex-1 text-left text-sm leading-tight">
            <span class="truncate font-medium">{{ name }}</span>
            <span class="truncate text-xs">Organizația activă</span>
          </div>
          <ChevronRight class="ml-auto" aria-hidden="true" />
        </NuxtLink>
      </SidebarMenuButton>
    </SidebarMenuItem>
  </SidebarMenu>
</template>
