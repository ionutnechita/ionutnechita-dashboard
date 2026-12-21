<script setup lang="ts">
import SocialLinks from "~/components/site/SocialLinks.vue";
import { ref } from "vue";
import { homeSections, profile } from "#shared/content";

defineOptions({ name: "SiteFooter" });

const currentYear = new Date().getFullYear();
const footerRef = ref<HTMLElement | null>(null);
useReveal(footerRef);

const quickLinks = homeSections;

const route = useRoute();

// Same-hash navigation is a duplicate for the router and would not scroll.
const onSectionLink = (event: MouseEvent, id: string) => {
  if (route.path !== "/" || route.hash !== `#${id}`) return;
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
    class="relative py-12 md:py-14 overflow-hidden bg-slate-950 dark:bg-slate-950 text-slate-200 dark:text-slate-200"
  >
    <!-- Decorative elements -->
    <div class="absolute inset-0 z-0 overflow-hidden">
      <div
        class="absolute top-0 left-1/4 w-96 h-96 rounded-full opacity-5 blur-3xl"
        style="
          background: radial-gradient(
            circle,
            rgba(249, 115, 22, 0.4) 0%,
            transparent 70%
          );
        "
      />
      <div
        class="absolute bottom-0 right-1/4 w-64 h-64 rounded-full opacity-5 blur-3xl"
        style="
          background: radial-gradient(
            circle,
            rgba(99, 102, 241, 0.3) 0%,
            transparent 70%
          );
        "
      />

      <!-- Subtle footer divider -->
      <div
        class="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-slate-700/20 to-transparent"
      />
    </div>

    <div class="container mx-auto px-6 relative z-10">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
        <!-- Brand/Info Column -->
        <div
          data-reveal="up"
        >
          <h3
            class="text-xl font-bold mb-5 inline-block relative footer-heading"
          >
            <span class="title-gradient">{{ profile.name }}</span>
          </h3>
          <p class="text-slate-400 dark:text-slate-400 mb-6">
            Dezvoltator software cu peste 10 ani de experiență, specializat în
            tehnologii web moderne și arhitecturi scalabile.
          </p>
          <SocialLinks variant="boxed" />
        </div>

        <!-- Quick Links Column -->
        <div
          data-reveal="up" data-reveal-delay="100"
        >
          <h3
            class="text-xl font-bold text-slate-50 dark:text-slate-50 mb-5 inline-block relative footer-heading"
          >
            Navigare rapidă
          </h3>
          <ul class="nav-links space-y-3">
            <li v-for="item in quickLinks" :key="item.id">
              <NuxtLink
                :to="{ path: '/', hash: `#${item.id}` }"
                class="nav-link"
                @click="onSectionLink($event, item.id)"
              >
                <span class="nav-dot" />
                <span>{{ item.label }}</span>
              </NuxtLink>
            </li>
          </ul>
        </div>

        <!-- Contact Column -->
        <div
          data-reveal="up" data-reveal-delay="200"
        >
          <h3
            class="text-xl font-bold text-slate-50 dark:text-slate-50 mb-5 inline-block relative footer-heading"
          >
            Contact
          </h3>
          <ul class="space-y-4">
            <li class="contact-item">
              <div class="contact-icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  style="color: #f97316"
                >
                  <path
                    d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"
                  />
                  <path
                    d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"
                  />
                </svg>
              </div>
              <a :href="`mailto:${profile.email}`" class="contact-text">
                {{ profile.email }}
              </a>
            </li>
            <li class="contact-item">
              <div class="contact-icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  style="color: #f97316"
                >
                  <path
                    fill-rule="evenodd"
                    d="M7 2a2 2 0 00-2 2v12a2 2 0 002 2h6a2 2 0 002-2V4a2 2 0 00-2-2H7zm3 14a1 1 0 100-2 1 1 0 000 2z"
                    clip-rule="evenodd"
                  />
                </svg>
              </div>
              <a :href="profile.phoneHref" class="contact-text">{{
                profile.phone
              }}</a>
            </li>
            <li class="contact-item">
              <div class="contact-icon">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  style="color: #f97316"
                >
                  <path
                    fill-rule="evenodd"
                    d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                    clip-rule="evenodd"
                  />
                </svg>
              </div>
              <span class="contact-text">{{ profile.location }}</span>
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
          class="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-slate-700/30 to-transparent"
        />

        <div class="flex flex-col md:flex-row justify-between items-center">
          <p class="text-slate-400 dark:text-slate-400 text-sm">
            © {{ currentYear }} {{ profile.name }}. Toate drepturile rezervate.
          </p>
          <div class="mt-4 md:mt-0 flex flex-wrap gap-y-2 justify-center">
            <NuxtLink
              to="/confidentialitate"
              class="text-sm text-slate-400 dark:text-slate-400 hover:text-orange-500 dark:hover:text-orange-500 transition-colors"
            >
              Politica de confidențialitate
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
/* Title gradient */
.title-gradient {
  background: linear-gradient(90deg, #f97316, #fb923c, #fdba74);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  display: inline-block;
}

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
  color: #94a3b8;
  transition: all 0.3s ease;
  padding: 4px 0;
  position: relative;
}

.nav-link:hover {
  color: #f97316;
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
  color: #94a3b8;
  transition: color 0.3s ease;
}

.contact-text:hover {
  color: #f97316;
}

/* Media queries */
@media (max-width: 768px) {
  .footer-heading::after {
    width: 30px;
  }
}
</style>
