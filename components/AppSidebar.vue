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

const navItems = [
  { title: 'Panou', url: '/dashboard', icon: LayoutDashboard },
  { title: 'Cont', url: '/account', icon: CircleUser },
  { title: 'Pagina principală', url: '/', icon: House },
]
</script>

<template>
  <Sidebar collapsible="icon">
    <SidebarHeader>
      <TeamSwitcher
        v-if="organization"
        :name="organization.name"
        :image-url="organization.imageUrl"
      />
      <!-- Keeps the menu below the fixed site header. -->
      <div v-else class="flex min-h-6 items-end justify-center">
        <div
          v-if="!isLoaded"
          class="mt-8 flex items-center gap-2 rounded-full bg-primary/10 px-2 py-1 text-xs text-primary"
          role="status"
        >
          <Loader2 class="size-3.5 animate-spin" aria-hidden="true" />
          <span class="group-data-[collapsible=icon]:sr-only">Se încarcă organizația...</span>
        </div>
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
