<script setup lang="ts">
import Header from "~/components/Header.vue";
import Footer from "~/components/Footer.vue";
import LanguageHint from "~/components/site/LanguageHint.vue";
import { useRoute } from "vue-router";
import { computed } from "vue";
import { pageNeedsClerk } from "~/utils/clerk";
const route = useRoute();
const isFooterVisible = computed(() => !pageNeedsClerk(route.path));
</script>

<template>
  <div class="layout-container">
    <a href="#main" class="skip-link">{{ $t("layout.skip") }}</a>
    <Header />
    <main id="main" class="main-content">
      <slot />
    </main>
    <Footer v-if="isFooterVisible" />
    <!-- Not on the sign-in and account pages: a visitor there is already using the site. -->
    <LanguageHint v-if="isFooterVisible" />
  </div>
</template>

<style scoped>
.layout-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.skip-link {
  position: absolute;
  left: 0.5rem;
  top: -4rem;
  z-index: 100;
  padding: 0.5rem 1rem;
  border-radius: 0.375rem;
  background: #ff5d01;
  color: #0f172a;
}

.skip-link:focus {
  top: 0.5rem;
}

.main-content {
  flex: 1;
  padding-top: 64px; /* Same as header height */
}
</style>
