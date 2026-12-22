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
const navItems = computed(() => [
  { title: 'Panou', url: localePath('/dashboard'), icon: LayoutDashboard },
  { title: 'Cont', url: localePath('/account'), icon: CircleUser },
  { title: 'Pagina principală', url: localePath('/'), icon: House },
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
        <span class="group-data-[collapsible=icon]:sr-only">Se încarcă organizația...</span>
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
