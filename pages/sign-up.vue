<script setup lang="ts">
import AuthPanel from '~/components/site/AuthPanel.vue'

const signInUrl = (target: string) => `/login?redirect=${encodeURIComponent(target)}`
</script>

<template>
  <AuthPanel v-slot="{ target }" title="Creare cont">
    <SignUp
      :sign-in-url="signInUrl(target)"
      :force-redirect-url="target"
      :sign-in-force-redirect-url="target"
    />
  </AuthPanel>
</template>
