<script setup lang="ts">
import SectionHeading from "~/components/site/SectionHeading.vue";
import { computed, ref } from "vue";
import { useMediaQuery, useMounted } from "@vueuse/core";

// Define skill category interface
interface SkillCategory {
  title: string;
  /** A title to translate (skills.categories.*); the others are the same in every language. */
  key?: string;
  skills: {
    name: string;
    /** A name to translate (skills.soft.*); the others are the same in every language. */
    key?: string;
    level: number; // 1-5 stars
    icon?: string;
  }[];
}

// Sample skills data
const skillCategories: SkillCategory[] = [
  {
    title: "Frontend",
    skills: [
      { name: "Vue", level: 5 },
      { name: "TypeScript", level: 5 },
      { name: "JavaScript", level: 5 },
      { name: "Nuxt.js", level: 4 },
      { name: "HTML/CSS", level: 5 },
      { name: "Tailwind CSS", level: 4 },
      { name: "Vuex/Pinia", level: 4 },
      { name: "GraphQL (client)", level: 3 },
    ],
  },
  {
    title: "Backend",
    skills: [
      { name: "Node.js", level: 5 },
      { name: "Express", level: 5 },
      { name: "API Design", level: 4 },
      { name: "MongoDB", level: 4 },
      { name: "PostgreSQL", level: 3 },
      { name: "GraphQL (server)", level: 3 },
      { name: "REST API", level: 5 },
      { name: "Microservices", level: 4 },
    ],
  },
  {
    title: "DevOps & Tools",
    key: "devops",
    skills: [
      { name: "Git", level: 5 },
      { name: "Docker", level: 4 },
      { name: "CI/CD", level: 4 },
      { name: "AWS", level: 3 },
      { name: "Linux", level: 4 },
      { name: "Agile/Scrum", level: 5 },
      { name: "Jest", level: 4 },
      { name: "Webpack", level: 3 },
    ],
  },
  {
    title: "Soft Skills",
    key: "soft",
    skills: [
      { name: "Conducerea echipei", key: "leadership", level: 4 },
      { name: "Comunicare", key: "communication", level: 5 },
      { name: "Rezolvarea problemelor", key: "problemSolving", level: 5 },
      { name: "Mentorat", key: "mentoring", level: 4 },
      { name: "Planificare", key: "planning", level: 4 },
      { name: "Adaptabilitate", key: "adaptability", level: 5 },
      { name: "Colaborare", key: "collaboration", level: 5 },
      { name: "Atenție la detalii", key: "detail", level: 4 },
    ],
  },
];

// Tech logos
const techLogos = [
  "Vue",
  "Nuxt.js",
  "TypeScript",
  "Node.js",
  "Express",
  "MongoDB",
  "AWS",
  "Docker",
  "Git",
  "Tailwind",
  "GraphQL",
  "Jest",
];

defineOptions({ name: "SkillsSection" });

const { t } = useI18n();
const categoryTitle = (category: SkillCategory) => (category.key ? t(`skills.categories.${category.key}`) : category.title);
const skillName = (skill: SkillCategory["skills"][number]) => (skill.key ? t(`skills.soft.${skill.key}`) : skill.name);

const sectionRef = ref<HTMLElement | null>(null);
useReveal(sectionRef);

// On a phone the cards sit in a row that scrolls sideways; only then is the
// row a stop for the keyboard, so arrow keys can scroll it. Read after mount:
// the server cannot know the width, and hydration keeps its attributes.
const mounted = useMounted();
const narrow = useMediaQuery("(max-width: 767px)");
const isPhone = computed(() => mounted.value && narrow.value);

// Render stars for skill level with animation
const renderStars = (level: number, skillIndex: number) => {
  return Array(5)
    .fill(null)
    .map((_, index) => {
      const isFilled = index < level;
      const delay = `${skillIndex * 50 + index * 100}ms`;
      return {
        filled: isFilled,
        delay: delay,
      };
    });
};

</script>

<template>
  <section
    id="skills"
    ref="sectionRef"
    class="py-16 md:py-24 relative overflow-hidden bg-site text-site-fg"
  >
    <!-- Drawn once; every star below refers to it. -->
    <svg class="absolute size-0" aria-hidden="true">
      <symbol id="skill-star" viewBox="0 0 24 24">
        <path
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z"
        />
      </symbol>
    </svg>


    <div class="container mx-auto px-6 relative z-10">
      <SectionHeading :title="t('skills.title')">
        {{ t("skills.lead") }}
      </SectionHeading>

      <!-- Skills: a row to swipe on a phone, a grid on larger screens -->
      <div
        class="skills-grid"
        role="region"
        :aria-label="t('skills.byCategory')"
        :tabindex="isPhone ? 0 : undefined"
      >
        <div
          v-for="(category, categoryIndex) in skillCategories"
          :key="categoryIndex"
          class="skill-card"
data-reveal="up"
          :data-reveal-delay="categoryIndex * 100"
        >
          <!-- Card header -->
          <h3
            class="text-xl font-bold text-site-strong mb-5 pb-3 border-b border-site-line category-title"
          >
            {{ categoryTitle(category) }}
          </h3>

          <!-- Skills list -->
          <ul class="space-y-4" :aria-label="categoryTitle(category)">
            <li
              v-for="(skill, skillIndex) in category.skills"
              :key="skillIndex"
              class="flex items-center justify-between gap-3 skill-item"
              :style="{ 'animation-delay': `${300 + skillIndex * 100}ms` }"
            >
              <span class="min-w-0 text-site-fg skill-name hyphens-auto [overflow-wrap:anywhere]">{{ skillName(skill) }}</span>
              <!-- Never squeezed: a long name wraps instead. -->
              <div
                class="flex shrink-0"
                role="img"
                :aria-label="`${skill.level} ${t('skills.of')} 5`"
              >
                <span
                  v-for="(star, i) in renderStars(skill.level, skillIndex)"
                  :key="i"
                  class="star-icon"
                  :class="{
                    'filled-star': star.filled,
                    'empty-star': !star.filled,
                  }"
                  :style="{ 'animation-delay': star.delay }"
                >
                  <svg class="w-4 h-4" fill="currentColor"><use href="#skill-star" /></svg>
                </span>
              </div>
            </li>
          </ul>
        </div>
      </div>

      <!-- Technologies section -->
      <div
        class="mt-20 text-center"
data-reveal="up"
        data-reveal-delay="400"
      >
        <h3 class="text-2xl font-bold mb-8 text-site-strong">
          {{ t("skills.tools") }}
        </h3>

        <div
          class="flex flex-wrap justify-center gap-3 max-w-3xl mx-auto"
        >
          <div
            v-for="(tech, index) in techLogos"
            :key="index"
            class="tech-logo"
data-reveal="scale"
            :data-reveal-delay="index * 50"
          >
            <span>{{ tech }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>

/* Skill cards: 1 column, then 2, then 4 from 1280 px, where a card holds the
   longest names ("Anpassungsfähigkeit") and five stars on one line; on a
   phone, a row to swipe with the next card peeking in from the edge. */
.skills-grid {
  display: grid;
  gap: 1.5rem;
}

@media (min-width: 768px) {
  .skills-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1280px) {
  .skills-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 2rem;
  }
}

@media (max-width: 767px) {
  .skills-grid {
    display: flex;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-padding-inline: 1.5rem;
    gap: 1rem;
    /* Edge to edge, the cards still lined up with the text. */
    margin-inline: -1.5rem;
    padding: 0.5rem 1.5rem 1rem;
    scrollbar-width: thin;
    scrollbar-color: var(--site-line-strong) transparent;
  }

  .skills-grid > .skill-card {
    flex: 0 0 85%;
    scroll-snap-align: start;
  }

  /* A swiped card leaves the name too little room beside the stars: the
     stars go under it, and the name keeps whole words. */
  .skill-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
  }
}

@media print {
  .skills-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    overflow: visible;
    margin-inline: 0;
    padding: 0;
  }
}

/* Skill cards */
.skill-card {
  background-color: var(--site-raised);
  border-radius: 0.5rem;
  padding: 1.5rem;
  border: 1px solid var(--site-line);
  position: relative;
  overflow: hidden;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.skill-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
  border-color: rgba(249, 115, 22, 0.3);
}

.skill-card::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: linear-gradient(90deg, #f97316, transparent);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.skill-card:hover::before {
  opacity: 1;
}

/* Category title animation */
.category-title {
  position: relative;
  display: inline-block;
}

.category-title::after {
  content: "";
  position: absolute;
  bottom: -3px;
  left: 0;
  width: 100%;
  height: 1px;
  background: linear-gradient(90deg, #f97316, transparent);
  transform-origin: left;
  transform: scaleX(0);
  transition: transform 0.5s ease;
}

.skill-card:hover .category-title::after {
  transform: scaleX(1);
}

/* Skill items */
.skill-item {
  position: relative;
  animation: fadeInUp 0.5s backwards;
}

.skill-name {
  transition: transform 0.3s ease, color 0.3s ease;
}

.skill-item:hover .skill-name {
  color: #f97316;
  transform: translateX(3px);
}

/* Star icons */
.star-icon {
  margin-left: 2px;
  animation: popIn 0.4s backwards;
}

.filled-star {
  color: #f97316;
}

.empty-star {
  color: var(--site-faint);
}

/* High contrast mode paints every star in the one text colour, and a
   black-and-white printer greys them alike: there an empty star is an
   outline, so the level shows by shape. */
@media (forced-colors: active), print {
  .empty-star svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.5;
  }
}

/* Tech logos */
.tech-logo {
  padding: 0.5rem 1.125rem;
  background-color: var(--site-raised);
  border-radius: 9999px;
  font-size: 0.9375rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--site-line);
  transition:
    transform 0.3s var(--ease-out-soft),
    border-color 0.3s var(--ease-out-soft),
    box-shadow 0.3s var(--ease-out-soft);
  position: relative;
  overflow: hidden;
}

.tech-logo span {
  color: var(--site-muted);
  transition: all 0.3s ease;
  position: relative;
  z-index: 1;
}

.tech-logo::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(249, 115, 22, 0.1), transparent);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.tech-logo:hover {
  transform: translateY(-2px);
  border-color: rgba(249, 115, 22, 0.5);
  box-shadow: 0 10px 15px -3px rgba(249, 115, 22, 0.1);
}

.tech-logo:hover::before {
  opacity: 1;
}

.tech-logo:hover span {
  color: #f97316;
}

/* Animation for title */
/* Custom animations */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes popIn {
  0% {
    opacity: 0;
    transform: scale(0);
  }
  70% {
    opacity: 1;
    transform: scale(1.2);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .skill-item,
  .star-icon {
    animation: none;
  }
}
</style>
