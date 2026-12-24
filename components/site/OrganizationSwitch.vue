<script setup lang="ts">
defineOptions({ name: "OrganizationSwitch" });

// Clerk's organization switcher, in the page's language and the site's
// colours. Their text is loaded here, so only an account that sees the
// switcher downloads it.
useClerkLook();
const { t } = useI18n();
const localePath = useLocalePath();
</script>

<template>
  <div class="rounded-lg border bg-card/40 p-4">
    <p class="mb-3 text-sm">{{ t('account.switchOrganization') }}</p>
    <OrganizationSwitcher :after-create-organization-url="localePath('/account')" :after-leave-organization-url="localePath('/account')" />
  </div>
</template>
