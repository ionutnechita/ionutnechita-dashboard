<script setup lang="ts">
import Hero from "~/components/Hero.vue";
import About from "~/components/About.vue";
import Experience from "~/components/Experience.vue";
import Skills from "~/components/Skills.vue";
import Projects from "~/components/Projects.vue";
import Contact from "~/components/Contact.vue";
import { homeSections, profile, showsSection } from "#shared/content";

const SITE_URL = "https://ionutnechita.ro";
const title = "Ionut Nechita";
const { t } = useI18n();
const description = computed(() => {
  const topics = homeSections.map((section) => t(`home.topics.${section.id}`));
  return `${t("home.description")} ${topics.slice(0, -1).join(", ")} ${t("home.and")} ${topics.at(-1)}.`;
});

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogType: "website",
  ogImage: `${SITE_URL}/og.png`,
  ogImageType: "image/png",
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: () => t("home.imageAlt"),
  twitterCard: "summary_large_image",
});

// Lets search engines tie the site to the same person's other profiles,
// described in the page's language.
const person = computed(() => ({
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  url: SITE_URL,
  description: t("footer.about"),
  sameAs: profile.links.map((link) => link.url),
}));

useHead({
  titleTemplate: null,
  script: [{ type: "application/ld+json", innerHTML: () => JSON.stringify(person.value) }],
});
</script>

<template>
  <div class="landing-page bg-space text-site-fg">
    <!-- Hero Section -->
    <Hero />

    <!-- About Section -->
    <About />

    <!-- Experience Section -->
    <Experience v-if="showsSection('experience')" />

    <!-- Skills Section -->
    <Skills />

    <!-- Projects Section -->
    <Projects v-if="showsSection('projects')" />

    <!-- Contact Section -->
    <Contact />
  </div>
</template>

<style scoped>
.bg-space {
  background-color: var(--site-bg);
  background-image: radial-gradient(
    circle at 50% 0%,
    rgba(255, 93, 1, 0.15) 0%,
    rgba(21, 28, 43, 0.15) 50%
  );
}
</style>
