<script setup lang="ts">
import { CircleUser, House, LayoutDashboard, Loader2 } from 'lucide-vue-next'
import NavMain from '~/components/NavMain.vue'
import NavUser from '~/components/NavUser.vue'
import TeamSwitcher from '~/components/TeamSwitcher.vue'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from '~/components/ui/sidebar'

// Most accounts have no organization: once loaded, the block is simply absent.
const { organization, isLoaded } = useOrganization()

const localePath = useLocalePath()
const { t } = useI18n()
const navItems = computed(() => [
  { title: t('sidebar.dashboard'), url: localePath('/dashboard'), icon: LayoutDashboard },
  { title: t('sidebar.account'), url: localePath('/account'), icon: CircleUser },
  { title: t('sidebar.home'), url: localePath('/'), icon: House },
])
</script>

<template>
  <!-- Below the site's fixed header (4rem), not under it. -->
  <Sidebar collapsible="icon" class="top-16 h-[calc(100svh-4rem)]">
    <SidebarHeader v-if="organization || !isLoaded">
      <TeamSwitcher
        v-if="organization"
        :name="organization.name"
        :image-url="organization.imageUrl"
      />
      <div
        v-else
        class="flex items-center gap-2 self-center rounded-full bg-primary/10 px-2 py-1 text-xs text-primary"
        role="status"
      >
        <Loader2 class="size-3.5 animate-spin" aria-hidden="true" />
        <span class="group-data-[collapsible=icon]:sr-only">{{ t('sidebar.loadingOrg') }}</span>
      </div>
    </SidebarHeader>

    <SidebarContent>
      <NavMain :items="navItems" />
    </SidebarContent>

    <SidebarFooter>
      <NavUser />
    </SidebarFooter>

    <SidebarRail />
  </Sidebar>
</template>
