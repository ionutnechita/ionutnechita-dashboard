<script setup lang="ts">
import type { LucideIcon } from 'lucide-vue-next'
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '~/components/ui/sidebar'

defineProps<{
  items: {
    title: string
    url: string
    icon: LucideIcon
  }[]
}>()

const route = useRoute()
const { setOpenMobile } = useSidebar()
</script>

<template>
  <SidebarGroup>
    <SidebarGroupLabel>{{ $t("ui.navigation") }}</SidebarGroupLabel>
    <SidebarMenu>
      <SidebarMenuItem v-for="item in items" :key="item.url">
        <SidebarMenuButton as-child :tooltip="item.title" :is-active="route.path === item.url">
          <NuxtLink :to="item.url" @click="setOpenMobile(false)">
            <component :is="item.icon" aria-hidden="true" />
            <span>{{ item.title }}</span>
          </NuxtLink>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  </SidebarGroup>
</template>
