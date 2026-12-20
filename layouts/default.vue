<script setup lang="ts">
import Header from "~/components/Header.vue";
import Footer from "~/components/Footer.vue";
import { useRoute } from "vue-router";
import { computed } from "vue";
const route = useRoute();
const isFooterVisible = computed(
  () => !["/dashboard", "/account", "/login", "/sign-up"].includes(route.path)
);
</script>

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
  color: #fff;
}

.skip-link:focus {
  top: 0.5rem;
}

.main-content {
  flex: 1;
  padding-top: 64px; /* Same as header height */
}
</style>

<template>
  <div class="layout-container">
    <a href="#main" class="skip-link">Sari la conținut</a>
    <Header />
    <main id="main" class="main-content">
      <slot />
    </main>
    <Footer v-if="isFooterVisible" />
  </div>
</template>
