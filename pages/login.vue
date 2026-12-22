<script setup lang="ts">
import AuthPanel from '~/components/site/AuthPanel.vue'

const localePath = useLocalePath()
const signUpUrl = (target: string) => `${localePath('/sign-up')}?redirect=${encodeURIComponent(target)}`
</script>

<template>
  <AuthPanel v-slot="{ target }" :title="$t('auth.signIn')">
    <SignIn
      :sign-up-url="signUpUrl(target)"
      :force-redirect-url="target"
      :sign-up-force-redirect-url="target"
    />
  </AuthPanel>
</template>
