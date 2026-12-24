<script setup lang="ts">
import { withoutLocale } from "#shared/i18n";
import { inject, ref, computed, watch, onMounted, onBeforeUnmount } from "vue";
import { useRoute } from "vue-router";
import type { Ref } from "vue";
import Logo from "./Logo.vue";
import { clerkSession } from "~/utils/clerk";
import { homeSections } from "#shared/content";

const sections = homeSections;

// Theme is owned by ThemeProvider.
const isDark = inject<Ref<boolean>>("isDarkMode", ref(true));
const toggleDarkMode = inject<() => void>("toggleDarkMode", () => {});

const route = useRoute();
const localePath = useLocalePath();
const { t, locale, locales } = useI18n();
const switchLocalePath = useSwitchLocalePath();
// The same page in each language; switchLocalePath keeps the hash, so the
// section being read stays open.
const languages = computed(() => locales.value.map((language) => ({
  code: language.code,
  name: language.name ?? language.code,
  to: switchLocalePath(language.code),
  current: language.code === locale.value,
})));
const isHomePage = computed(() => withoutLocale(route.path) === "/");
const lightTheme = computed(() => !isDark.value);

// Not useAuth(): Clerk is started only when needed, see utils/clerk.ts.
const isSignedIn = computed(() => clerkSession.value?.isSignedIn.value === true);

// The section being read, shown in the menu (home page only).
const activeSection = useActiveSection(
  () => sections.map((section) => section.id),
  () => isHomePage.value
);
const currentFor = (id: string) =>
  activeSection.value === id ? ("location" as const) : undefined;

const isMobileMenuOpen = ref(false);
const closeMenu = () => {
  isMobileMenuOpen.value = false;
};
const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value;
};

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// On the home page the brand link scrolls to the top instead of navigating.
const onTopLink = (event: MouseEvent) => {
  closeMenu();
  if (isHomePage.value) {
    event.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }
};

// Same-hash navigation is a duplicate for the router and would not scroll.
const onSectionLink = (event: MouseEvent, id: string) => {
  closeMenu();
  if (isHomePage.value && route.hash === `#${id}`) {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }
};

const { signOut, failed: signOutFailed } = useSignOut();
const handleLogout = () => {
  closeMenu();
  return signOut();
};

const isScrolled = ref(false);
let scrollTimeout: ReturnType<typeof setTimeout> | null = null;

const handleScroll = () => {
  if (scrollTimeout) return;
  scrollTimeout = setTimeout(() => {
    isScrolled.value = window.scrollY > 50;
    scrollTimeout = null;
  }, 10);
};

const menuButton = ref<HTMLButtonElement | null>(null);

const onKeydown = (event: KeyboardEvent) => {
  if (event.key !== "Escape" || !isMobileMenuOpen.value) return;
  // Focus inside the menu would otherwise fall back to the start of the page.
  const focusWasInMenu = document.activeElement?.closest(".mobile-menu") !== null;
  closeMenu();
  if (focusWasInMenu) menuButton.value?.focus();
};

watch(() => route.fullPath, closeMenu);

onMounted(() => {
  isScrolled.value = window.scrollY > 50;
  window.addEventListener("scroll", handleScroll, { passive: true });
  window.addEventListener("keydown", onKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", handleScroll);
  window.removeEventListener("keydown", onKeydown);
  if (scrollTimeout) clearTimeout(scrollTimeout);
});
</script>

<template>
  <header
    :class="[
      'header-container print-hidden',
      { scrolled: isScrolled, 'light-theme': lightTheme, 'menu-open': isMobileMenuOpen },
    ]"
  >
    <div class="header-content">
      <div class="brand">
        <NuxtLink :to="localePath('/')" class="brand-link" :aria-label="`Ionut Nechita, ${t('nav.homeLink')}`" @click="onTopLink">
          <Logo />
        </NuxtLink>
      </div>

      <nav class="hidden min-[900px]:flex items-center space-x-4 lg:space-x-6 ml-auto pl-4 mr-2 lg:mr-6" :aria-label="t('nav.sections')">
        <NuxtLink :to="localePath('/')" class="nav-link" @click="onTopLink">{{ t("nav.home") }}</NuxtLink>

        <NuxtLink
          v-for="item in sections"
          :key="item.id"
          :to="{ path: localePath('/'), hash: `#${item.id}` }"
          :class="['nav-link', { 'contact-button': 'isContact' in item }]"
          :aria-current="currentFor(item.id)"
          @click="onSectionLink($event, item.id)"
        >{{ t(`nav.${item.id}`) }}</NuxtLink>
        <div class="header-separator" aria-hidden="true" />
      </nav>

      <div class="nav-buttons">
        <ClientOnly>
          <NuxtLink
            v-if="isSignedIn"
            :to="localePath('/dashboard')"
            class="dashboard-button tooltip"
            :aria-label="t('nav.dashboard')"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon" aria-hidden="true"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
          </NuxtLink>
        </ClientOnly>

        <NuxtLink
          :to="localePath('/account')"
          prefetch-on="interaction"
          class="account-button tooltip"
          :aria-label="isSignedIn ? t('nav.account') : t('nav.signIn')"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
        </NuxtLink>

        <ClientOnly>
          <button
            v-if="isSignedIn"
            type="button"
            class="logout-button tooltip"
            :aria-label="t('nav.signOut')"
            @click="handleLogout"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>
          </button>
        </ClientOnly>

        <!-- The same page in the other languages: links, so that they work
             without JavaScript and search engines follow them. -->
        <nav class="language-switch hidden min-[900px]:flex" :aria-label="t('nav.language')">
          <NuxtLink
            v-for="language in languages"
            :key="language.code"
            :to="language.to"
            :lang="language.code"
            :hreflang="language.code"
            :aria-current="language.current ? 'true' : undefined"
            class="language-link"
          >{{ language.code.toUpperCase() }}<span class="sr-only">, {{ language.name }}</span></NuxtLink>
        </nav>

        <button
          type="button"
          class="theme-toggle-btn tooltip"
          :aria-label="t('nav.theme')"
          @click="toggleDarkMode"
        >
          <svg v-if="!isDark" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>
          <svg v-else xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon" aria-hidden="true"><circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" /></svg>
        </button>

        <button
          ref="menuButton"
          type="button"
          class="min-[900px]:hidden ml-2 mobile-menu-button"
          :aria-label="t('nav.menu')"
          :aria-expanded="isMobileMenuOpen"
          @click="toggleMobileMenu"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path v-if="isMobileMenuOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>
    </div>

    <!-- Dims the page under the open menu; a tap on it closes the menu. -->
    <Transition name="backdrop-fade">
      <div v-if="isMobileMenuOpen" class="mobile-backdrop" aria-hidden="true" @click="closeMenu" />
    </Transition>

    <Transition name="menu-fade">
      <div v-if="isMobileMenuOpen" class="mobile-menu">
        <div class="container mx-auto px-6 pt-2 pb-5">
          <nav class="flex flex-col" :aria-label="t('nav.mobileMenu')">
            <NuxtLink :to="localePath('/')" class="mobile-nav-link" @click="onTopLink">{{ t("nav.home") }}</NuxtLink>

            <NuxtLink
              v-for="item in sections"
              :key="item.id"
              :to="{ path: localePath('/'), hash: `#${item.id}` }"
              :class="'isContact' in item ? 'mobile-contact-link' : 'mobile-nav-link'"
              :aria-current="currentFor(item.id)"
              @click="onSectionLink($event, item.id)"
            >{{ t(`nav.${item.id}`) }}</NuxtLink>

            <ClientOnly>
              <template v-if="isSignedIn">
                <NuxtLink :to="localePath('/dashboard')" class="mobile-dashboard-link" @click="closeMenu">
                  {{ t("nav.dashboard") }}
                </NuxtLink>
                <a href="#" class="mobile-logout-link" @click.prevent="handleLogout">
                  {{ t("nav.signOut") }}
                </a>
              </template>
            </ClientOnly>
          </nav>
          <nav class="mobile-language-switch" :aria-label="t('nav.language')">
            <NuxtLink
              v-for="language in languages"
              :key="language.code"
              :to="language.to"
              :lang="language.code"
              :hreflang="language.code"
              :aria-current="language.current ? 'true' : undefined"
              class="mobile-language-link"
              @click="closeMenu"
            >{{ language.name }}</NuxtLink>
          </nav>
        </div>
      </div>
    </Transition>
    <p
      v-if="signOutFailed"
      role="alert"
      class="absolute top-full right-4 mt-2 rounded-md bg-red-700 px-4 py-2 text-sm text-white shadow-lg"
    >
      {{ t("nav.signOutFailed") }}
    </p>
  </header>
</template>

<style scoped>
.header-container {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 64px;
  color: #ffffff;
  z-index: 50;
  transition: all 0.3s ease;

  /* Dark theme default */
  background-color: rgba(12, 12, 29, 0.05);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

/* Light theme styles */
.header-container.light-theme {
  background-color: rgba(255, 255, 255, 0.05);
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  color: #1a1a2e;
}

.header-container.scrolled {
  background-color: rgba(12, 12, 29, 0.9);
  box-shadow: 0 2px 15px rgba(0, 0, 0, 0.1);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
}

.header-container.light-theme.scrolled {
  background-color: rgba(255, 255, 255, 0.9);
  box-shadow: 0 2px 15px rgba(0, 0, 0, 0.05);
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
}

.header-content {
  max-width: 1200px;
  width: 100%;
  height: 100%;
  margin: 0 auto;
  padding: 0 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.brand {
  display: flex;
  align-items: center;
}

.brand-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  text-decoration: none;
  transition: color 0.3s ease;
  cursor: pointer;
}

/* Navigation links */
.nav-link {
  position: relative;
  /* "Über mich" on one line, even in a narrow window. */
  white-space: nowrap;
  color: #e5e7eb;
  transition: color 0.3s ease;
  cursor: pointer;
}

/* The section being read: orange, with a line that grows in under it. */
.nav-link::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: -0.375rem;
  height: 2px;
  border-radius: 9999px;
  background-color: var(--color-brand-500);
  transform: scaleX(0);
  transition: transform 0.35s var(--ease-out-soft);
}

.nav-link[aria-current="location"] {
  color: var(--color-brand-400);
}

.nav-link[aria-current="location"]::after {
  transform: scaleX(1);
}

.mobile-menu [aria-current="location"] {
  color: var(--color-brand-400);
}

.nav-link:hover {
  color: #ff5d01;
}

.header-container.light-theme .nav-link {
  color: #4b5563;
}

/* On white, the darker orange: the bright one is too faint for text. */
.header-container.light-theme .nav-link:hover {
  color: #c2410c;
}

.contact-button {
  background: none;
  color: #e5e7eb;
  border: none;
  padding: 0.5rem 0;
  border-radius: 0;
  transition: color 0.3s ease;
  font: inherit;
  cursor: pointer;
}

.contact-button::after {
  bottom: 0.125rem;
}

.header-container.light-theme .contact-button {
  color: #4b5563;
}

.header-container.light-theme .contact-button:hover {
  color: #c2410c;
}

.contact-button:hover {
  background: none;
  color: #ff5d01;
}

.nav-buttons {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.header-separator {
  width: 1px;
  height: 1.8rem;
  background: #cbd5e1;
  margin: 0 1rem;
  opacity: 0.5;
  transition: background 0.3s, opacity 0.3s;
}
.header-container.light-theme .header-separator {
  background: #374151;
  opacity: 0.6;
}

/* The menu, the languages and the buttons take the bar from 900 px up, in
   the longest language (German) and with the account's buttons; below, the
   phone menu holds them. Up to a laptop they stand closer together. */
@media (min-width: 900px) and (max-width: 1023px) {
  .header-separator {
    margin: 0 0.5rem;
  }

  .header-content .nav-buttons {
    gap: 0.375rem;
  }
}

/* Languages: short codes on a computer, the open one in orange. */
.language-switch {
  align-items: center;
  gap: 0.125rem;
}

.language-link {
  min-width: 1.75rem;
  padding: 0.375rem 0.25rem;
  border-radius: 0.25rem;
  color: #94a3b8;
  font-size: 0.8125rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-align: center;
  transition: color 0.3s ease;
}

.language-link:hover {
  color: #ff5d01;
}

.language-link[aria-current="true"] {
  color: var(--color-brand-400);
}

.header-container.light-theme .language-link {
  color: #475569;
}

.header-container.light-theme .language-link:hover,
.header-container.light-theme .language-link[aria-current="true"] {
  color: #c2410c;
}

/* Theme toggle button */
.theme-toggle-btn {
  background: none;
  color: #e5e7eb;
  border: none;
  padding: 0.5rem 0;
  border-radius: 0;
  font: inherit;
  cursor: pointer;
  transition: color 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
}

.header-container.light-theme .theme-toggle-btn {
  color: #4b5563;
}

.header-container.light-theme .theme-toggle-btn:hover {
  color: #ff5d01;
}

.theme-toggle-btn:hover {
  background: none;
  color: #ff5d01;
}

.header-container.light-theme .theme-toggle-btn:hover {
  background: none;
  color: #ff5d01;
}

/* Account, Dashboard and Logout buttons */
.account-button,
.dashboard-button,
.logout-button {
  background: none;
  color: #e5e7eb;
  border: none;
  padding: 0.5rem 0;
  border-radius: 0;
  font: inherit;
  cursor: pointer;
  transition: color 0.3s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
}

.header-container.light-theme .account-button {
  color: #4b5563;
}

.account-button:hover {
  color: #ff5d01;
}

.dashboard-button {
  background: none;
  color: #e5e7eb;
  border: none;
}

.header-container.light-theme .dashboard-button {
  color: #4b5563;
}

.header-container.light-theme .dashboard-button:hover {
  color: #ff5d01;
}

.dashboard-button:hover {
  color: #ff5d01;
}

.logout-button {
  background: none;
  color: #e5e7eb;
  border: none;
}

.header-container.light-theme .logout-button {
  color: #4b5563;
}

.header-container.light-theme .logout-button:hover {
  color: #ff5d01;
}

.logout-button:hover {
  color: #ff5d01;
}

.header-container a:focus-visible,
.header-container button:focus-visible {
  outline: 2px solid #ff5d01;
  outline-offset: 2px;
}

.icon {
  width: 20px;
  height: 20px;
  stroke-width: 1.5;
  stroke: currentColor;
}

/* Mobile menu button */
.mobile-menu-button {
  color: #e5e7eb;
  transition: color 0.3s ease;
}

.header-container.light-theme .mobile-menu-button {
  color: #4b5563;
}

.mobile-menu-button:hover {
  color: #ffffff;
}

.header-container.light-theme .mobile-menu-button:hover {
  color: #1e293b;
}

/* Mobile menu */
.mobile-menu {
  position: relative;
  z-index: 1;
  display: none;
  background-color: var(--site-bg);
  border-bottom: 1px solid var(--site-line);
  box-shadow: 0 24px 40px -24px rgb(0 0 0 / 0.45);
}

/* Under the menu, over the page (the header is its containing block). */
.mobile-backdrop {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  height: 100svh;
  display: none;
  background-color: rgb(2 6 23 / 0.45);
  backdrop-filter: blur(2px);
}

/* With the menu open, the header is as solid as the menu under it. */
.header-container.menu-open {
  background-color: var(--site-bg);
}

@media (max-width: 899px) {
  .mobile-menu,
  .mobile-backdrop {
    display: block;
  }

  .mobile-menu .mobile-nav-link,
  .mobile-menu .mobile-contact-link,
  .mobile-menu .mobile-dashboard-link,
  .mobile-menu .mobile-logout-link {
    display: block;
    padding: 0.875rem 0;
    font-size: 1.0625rem;
    border-bottom: 1px solid var(--site-line);
  }
}

.backdrop-fade-enter-active,
.backdrop-fade-leave-active {
  transition: opacity 0.3s var(--ease-out-soft);
}

.backdrop-fade-enter-from,
.backdrop-fade-leave-to {
  opacity: 0;
}

/* Languages in the phone menu: their names, under a line. */
.mobile-language-switch {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem 1.25rem;
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px solid rgb(148 163 184 / 0.25);
}

.mobile-language-link {
  color: #94a3b8;
  padding: 0.5rem 0;
  transition: color 0.3s ease;
}

.mobile-language-link[aria-current="true"] {
  color: var(--color-brand-400);
}

.header-container.light-theme .mobile-menu .mobile-language-link {
  color: #475569;
}

.header-container.light-theme .mobile-menu .mobile-language-link[aria-current="true"] {
  color: #c2410c;
}

/* Mobile navigation links */
.mobile-nav-link {
  color: #e5e7eb;
  transition: color 0.3s ease;
  padding: 0.5rem 0;
}

.header-container.light-theme .mobile-menu .mobile-nav-link {
  color: #4b5563;
}

.mobile-nav-link:hover {
  color: #ff5d01;
}

/* On white, the darker orange: the bright one is too faint for text. */
.header-container.light-theme .mobile-menu .mobile-nav-link:hover {
  color: #c2410c;
}

.mobile-contact-link {
  color: var(--site-accent);
  transition: opacity 0.3s ease;
  padding: 0.5rem 0;
}

.mobile-contact-link:hover {
  opacity: 0.8;
}

.mobile-dashboard-link {
  color: #e5e7eb;
  transition: color 0.3s ease;
  padding: 0.5rem 0;
}

.header-container.light-theme .mobile-menu .mobile-dashboard-link {
  color: #4b5563;
}

.mobile-dashboard-link:hover {
  color: #3b82f6;
}

.mobile-logout-link {
  color: #ef4444;
  transition: color 0.3s ease;
  padding: 0.5rem 0;
}

.mobile-logout-link:hover {
  color: #dc2626;
}

/* Tooltip styles */
.tooltip {
  position: relative;
}

/* The tooltip says the button's name; for the account link, the name of
   the moment: sign in for a visitor, the account once signed in. */
.tooltip::after {
  content: attr(aria-label);
  position: absolute;
  bottom: -30px;
  left: 50%;
  transform: translateX(-50%);
  background-color: #1a1a2e;
  color: #ffffff;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.2s, visibility 0.2s;
  pointer-events: none;
  white-space: nowrap;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  /* Invisible, until high contrast mode draws it round the tooltip. */
  border: 1px solid transparent;
  z-index: 100;
}

.header-container.light-theme .tooltip::after {
  background-color: #ffffff;
  color: #1a1a2e;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

/* The last button sits by the window's edge: its tooltip lines up with
   the button's right side, not its middle, so it stays inside. */
.theme-toggle-btn.tooltip::after {
  left: auto;
  right: 0;
  transform: none;
}

/* Shown to the keyboard as well as to the mouse. */
.tooltip:hover::after,
.tooltip:focus-visible::after {
  opacity: 1;
  visibility: visible;
}

/* Menu transitions */
.menu-fade-enter-active,
.menu-fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.menu-fade-enter-from,
.menu-fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

@media (max-width: 899px) {
  /* The phone menu lists the dashboard and the sign-out; in the bar they
     would leave the name no room. */
  .dashboard-button,
  .logout-button {
    display: none;
  }
}

/* The narrowest phones, and any phone zoomed in: the name and three icons
   fit in 320 px with a smaller margin. */
@media (max-width: 359px) {
  .header-content {
    padding: 0 1rem;
  }

  .header-content .nav-buttons {
    gap: 0.375rem;
  }

  .header-content .mobile-menu-button {
    margin-left: 0;
  }

  .header-content :deep(.brand-text) {
    font-size: 1.125rem;
  }
}

@media (max-width: 899px) {
  .nav-buttons {
    gap: 0.5rem;
  }

  .tooltip::after {
    display: none;
  }
}

/* The section being read, in the page's orange, in either theme: doubled to
   outweigh the light theme's colours for the links above. */
.header-container.header-container .nav-link[aria-current="location"],
.header-container.header-container .mobile-menu [aria-current="location"] {
  color: var(--site-accent);
}
</style>
