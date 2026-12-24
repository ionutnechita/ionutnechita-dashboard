<script setup lang="ts">
import { withoutLocale } from "#shared/i18n";
import SocialLinks from "~/components/site/SocialLinks.vue";
import ContactIcon from "~/components/site/ContactIcon.vue";
import { ref } from "vue";
import { homeSections, profile } from "#shared/content";

defineOptions({ name: "SiteFooter" });

const currentYear = new Date().getFullYear();
const footerRef = ref<HTMLElement | null>(null);
useReveal(footerRef);

const quickLinks = homeSections;

const route = useRoute();
const localePath = useLocalePath();
const { t } = useI18n();
// The address may break after the @ in a narrow column, as in the contact section.
const at = profile.email.lastIndexOf("@");
const emailUser = profile.email.slice(0, at);
const emailDomain = profile.email.slice(at + 1);

// Same-hash navigation is a duplicate for the router and would not scroll.
const onSectionLink = (event: MouseEvent, id: string) => {
  if (withoutLocale(route.path) !== "/" || route.hash !== `#${id}`) return;
  event.preventDefault();
  document.getElementById(id)?.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth",
  });
};
</script>

<template>
  <footer
    ref="footerRef"
    class="relative py-12 md:py-14 overflow-hidden bg-site text-site-fg print-hidden"
  >
    <!-- Subtle footer divider -->
    <div
      class="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-site-line to-transparent"
      aria-hidden="true"
    />

    <div class="container mx-auto px-6 relative z-10">
      <!-- On a tablet the brand takes the first row, so the address in the third column needs no break. -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 md:gap-12">
        <!-- Brand/Info Column -->
        <div
          class="md:col-span-2 lg:col-span-1"
          data-reveal="up"
        >
          <h3
            class="text-xl font-bold mb-5 inline-block relative footer-heading"
          >
            <span class="text-brand-gradient">{{ profile.name }}</span>
          </h3>
          <p class="text-site-muted mb-6 max-w-md">
            {{ t("footer.about") }}
          </p>
          <SocialLinks variant="boxed" />
        </div>

        <!-- Quick Links Column -->
        <div
          data-reveal="up" data-reveal-delay="100"
        >
          <h3
            class="text-xl font-bold text-site-strong mb-5 inline-block relative footer-heading"
          >
            {{ t("footer.quickLinks") }}
          </h3>
          <ul class="nav-links space-y-3">
            <li v-for="item in quickLinks" :key="item.id">
              <NuxtLink
                :to="{ path: localePath('/'), hash: `#${item.id}` }"
                class="nav-link"
                @click="onSectionLink($event, item.id)"
              >
                <span class="nav-dot" />
                <span>{{ t(`nav.${item.id}`) }}</span>
              </NuxtLink>
            </li>
          </ul>
        </div>

        <!-- Contact Column -->
        <div
          data-reveal="up" data-reveal-delay="200"
        >
          <h3
            class="text-xl font-bold text-site-strong mb-5 inline-block relative footer-heading"
          >
            {{ t("footer.contact") }}
          </h3>
          <ul class="space-y-4">
            <li class="contact-item">
              <div class="contact-icon">
                <ContactIcon name="email" class="h-5 w-5" />
              </div>
              <a :href="`mailto:${profile.email}`" class="contact-text">{{ emailUser }}@<wbr>{{ emailDomain }}</a>
            </li>
            <li class="contact-item">
              <div class="contact-icon">
                <ContactIcon name="phone" class="h-5 w-5" />
              </div>
              <a :href="profile.phoneHref" class="contact-text">{{
                profile.phone
              }}</a>
            </li>
            <li class="contact-item">
              <div class="contact-icon">
                <ContactIcon name="location" class="h-5 w-5" />
              </div>
              <span class="contact-text">{{ t("profile.location") }}</span>
            </li>
          </ul>
        </div>
      </div>

      <!-- Copyright -->
      <div
        class="relative mt-14 pt-8"
data-reveal="up" data-reveal-delay="300"
      >
        <!-- Border gradient -->
        <div
          class="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-site-line to-transparent"
        />

        <div class="flex flex-col md:flex-row justify-between items-center">
          <p class="text-site-muted text-sm">
            © {{ currentYear }} {{ profile.name }}. {{ t("footer.rights") }}
          </p>
          <div class="mt-4 md:mt-0 flex flex-wrap gap-y-2 justify-center">
            <NuxtLink
              :to="localePath('/confidentialitate')"
              class="inline-flex min-h-6 items-center text-sm text-site-muted hover:text-site-accent transition-colors"
            >
              {{ t("footer.privacy") }}
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
/* Title gradient */

/* Footer heading style */
.footer-heading::after {
  content: "";
  position: absolute;
  bottom: -10px;
  left: 0;
  width: 40px;
  height: 2px;
  background: linear-gradient(90deg, #f97316, transparent);
  transition: width 0.3s ease;
}

.footer-heading:hover::after {
  width: 100%;
}



/* Navigation links */
.nav-links {
  display: flex;
  flex-direction: column;
}

.nav-link {
  display: flex;
  align-items: center;
  color: var(--site-muted);
  transition: all 0.3s ease;
  padding: 4px 0;
  position: relative;
}

.nav-link:hover {
  color: var(--site-accent);
  transform: translateX(8px);
}

.nav-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: rgba(249, 115, 22, 0.3);
  margin-right: 12px;
  transition: all 0.3s ease;
}

.nav-link:hover .nav-dot {
  background-color: #f97316;
  transform: scale(1.5);
}

/* Contact items */
.contact-item {
  display: flex;
  align-items: center;
  transition: all 0.3s ease;
}

.contact-item:hover {
  transform: translateX(5px);
}

.contact-icon {
  margin-right: 12px;
  transition: all 0.3s ease;
}

.contact-item:hover .contact-icon {
  transform: scale(1.2);
}

.contact-text {
  min-width: 0;
  overflow-wrap: anywhere;
  color: var(--site-muted);
  transition: color 0.3s ease;
}

.contact-text:hover {
  color: var(--site-accent);
}

/* Media queries */
@media (max-width: 768px) {
  .footer-heading::after {
    width: 30px;
  }
}
</style>
