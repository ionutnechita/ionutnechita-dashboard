<template>
  <ThemeProvider>
    <NuxtRouteAnnouncer />
    <div class="min-h-screen bg-background text-foreground transition-colors duration-300">
      <NuxtLayout>
        <NuxtPage />
      </NuxtLayout>
    </div>
  </ThemeProvider>
</template>
