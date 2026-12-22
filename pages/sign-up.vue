<script setup lang="ts">
import AuthPanel from '~/components/site/AuthPanel.vue'

const localePath = useLocalePath()
const signInUrl = (target: string) => `${localePath('/login')}?redirect=${encodeURIComponent(target)}`
</script>

<template>
  <AuthPanel v-slot="{ target }" :title="$t('auth.signUp')">
    <SignUp
      :sign-in-url="signInUrl(target)"
      :force-redirect-url="target"
      :sign-in-force-redirect-url="target"
    />
  </AuthPanel>
</template>
