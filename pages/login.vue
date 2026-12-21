<script setup lang="ts">
import AuthPanel from '~/components/site/AuthPanel.vue'

const signUpUrl = (target: string) => `/sign-up?redirect=${encodeURIComponent(target)}`
</script>

<template>
  <AuthPanel v-slot="{ target }" title="Autentificare">
    <SignIn
      :sign-up-url="signUpUrl(target)"
      :force-redirect-url="target"
      :sign-up-force-redirect-url="target"
    />
  </AuthPanel>
</template>
