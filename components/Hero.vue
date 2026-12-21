<script setup lang="ts">
import SocialLinks from "~/components/site/SocialLinks.vue";
import { ref } from "vue";
import { profile, showsSection } from "#shared/content";

defineOptions({ name: "HeroSection" });

const heroRef = ref<HTMLElement | null>(null);
useReveal(heroRef);
</script>

<template>
  <section
    ref="heroRef"
    class="relative min-h-[100svh] flex items-center pt-24 pb-28 overflow-hidden bg-slate-950 dark:bg-slate-950 text-slate-200 dark:text-slate-200"
  >
    <!-- Background elements for depth -->
    <div class="absolute inset-0 z-0">
      <div
        class="absolute top-1/4 right-1/5 w-32 h-32 rounded-full blur-3xl parallax-element opacity-50"
        style="background-color: rgba(249, 115, 22, 0.05)"
      />
      <div
        class="absolute bottom-1/3 left-1/5 w-48 h-48 rounded-full blur-3xl parallax-element opacity-50"
        style="background-color: rgba(99, 102, 241, 0.05)"
      />
      <div
        class="absolute top-2/3 right-1/4 w-24 h-24 rounded-full blur-2xl parallax-element opacity-50"
        style="background-color: rgba(8, 145, 178, 0.05)"
      />
    </div>

    <div class="container mx-auto px-6 z-10 relative">
      <div
        class="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-12 items-start lg:items-center"
      >
        <!-- Text content, left side -->
        <div class="text-content" data-reveal="up">
          <p class="hero-eyebrow">Bine ai venit</p>
          <h1
            class="mb-5 text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.05] tracking-tight"
          >
            <span class="block text-brand-gradient cursor-after glow-effect">{{
              profile.name.toUpperCase()
            }}</span>
          </h1>

          <div
            class="mt-6 text-lg md:text-xl text-slate-300 dark:text-slate-300 max-w-xl leading-relaxed"
          >
            <p>
              Descoperă cum poți aduce la viață proiecte digitale complexe
              alături de mine, într-o experiență tehnică ce va transforma
              viziunea ta în realitate în lumea software-ului modern.
            </p>
          </div>

          <div class="mt-8 flex flex-wrap gap-4">
            <a href="#contact" class="btn-primary"> Discută cu mine </a>
            <a v-if="showsSection('projects')" href="#projects" class="btn-secondary"> Vezi portofoliul </a>
          </div>

          <div class="mt-10">
            <SocialLinks variant="plain" />
          </div>
        </div>

        <!-- Hero illustration, right side -->
        <div
          class="hidden lg:flex justify-center items-center relative"
          data-reveal="up"
          data-reveal-delay="150"
        >
          <div class="relative max-w-sm mx-auto animate-float-slow">
            <!-- Main illustration circle - centrată mai bine -->
            <div
              class="aspect-square rounded-full bg-slate-900/40 backdrop-blur-lg border border-slate-700/50 flex items-center justify-center overflow-hidden shadow-2xl relative z-20"
            >
              <!-- Inner content -->
              <div
                class="relative w-4/5 h-4/5 flex items-center justify-center"
              >
                <div
                  class="absolute inset-0 opacity-60"
                  style="
                    background: radial-gradient(
                      circle,
                      rgba(249, 115, 22, 0.2) 0%,
                      transparent 70%
                    );
                  "
                />

                <!-- Main icon or avatar - Centered better -->
                <div
                  class="relative z-10 transform hover:scale-105 transition-transform duration-500 flex justify-center items-center w-full h-full"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-3/5 w-3/5 mx-auto"
                    style="color: #f97316"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1"
                      d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
                    />
                  </svg>
                </div>
              </div>
            </div>

            <!-- Decorative elements - ajustate pentru centrare -->
            <div
              class="absolute -top-6 -right-6 w-16 h-16 rounded-full blur-md animate-pulse z-10"
              style="background: linear-gradient(90deg, #f97316, #fb923c)"
            />
            <div
              class="absolute -bottom-8 left-1/2 -translate-x-1/2 w-24 h-6 bg-orange-500/30 blur-xl rounded-full animate-pulse-slow z-10"
            />

            <!-- Orbital circles - ajustate pentru centrare -->
            <div
              class="absolute inset-0 w-full h-full rounded-full border border-[#f97316]/20 animate-rotate-slow z-0"
            />
            <div
              class="absolute -inset-4 w-[calc(100%+2rem)] h-[calc(100%+2rem)] rounded-full border border-slate-500/10 animate-rotate z-0"
            />
            <div
              class="absolute -inset-8 w-[calc(100%+4rem)] h-[calc(100%+4rem)] rounded-full border border-slate-500/5 animate-rotate-reverse z-0"
            />

            <!-- Floating particles - dispersate în jurul centrului -->
            <div
              class="absolute top-1/4 -left-10 w-6 h-6 rounded-full blur-sm animate-float-particles z-10"
              style="background-color: rgba(56, 189, 248, 0.3)"
            />
            <div
              class="absolute bottom-1/4 -right-4 w-4 h-4 rounded-full blur-sm animate-float-particles-reverse z-10"
              style="background-color: rgba(168, 85, 247, 0.4)"
            />
            <div
              class="absolute top-3/4 left-1/4 w-3 h-3 rounded-full blur-sm animate-pulse z-10"
              style="background-color: rgba(249, 115, 22, 0.6)"
            />
          </div>

          <!-- Background decorative elements - adjustate pentru centrare -->
          <div
            class="absolute top-0 right-0 w-40 h-40 rounded-full border border-[#f97316]/10 animate-rotate opacity-40 parallax-element"
          />
          <div
            class="absolute bottom-0 left-0 w-64 h-64 rounded-full border border-indigo-500/10 animate-rotate-reverse opacity-30 parallax-element"
          />
          <div
            class="absolute top-1/2 right-1/4 w-8 h-8 rounded-full opacity-20 blur-xl animate-pulse-slow parallax-element"
            style="
              background: linear-gradient(
                135deg,
                rgba(249, 115, 22, 0.5),
                rgba(168, 85, 247, 0.5)
              );
            "
          />

          <!-- Spotlights pentru efect cosmic -->
          <div
            class="absolute -top-20 left-1/3 w-80 h-80 rounded-full blur-3xl opacity-10 z-0"
            style="
              background: radial-gradient(
                circle,
                rgba(249, 115, 22, 0.6) 0%,
                transparent 70%
              );
            "
          />
          <div
            class="absolute -bottom-20 right-1/3 w-80 h-80 rounded-full blur-3xl opacity-10 z-0"
            style="
              background: radial-gradient(
                circle,
                rgba(56, 189, 248, 0.6) 0%,
                transparent 70%
              );
            "
          />
        </div>
      </div>
    </div>

    <!-- A pointer cue to the next section; touch screens and short windows do without. -->
    <a href="#about" class="scroll-cue">
      <span class="text-sm tracking-wider">Derulează<span class="sr-only"> la secțiunea Despre</span></span>
      <span class="scroll-cue-mouse" aria-hidden="true">
        <span class="w-1.5 h-3 rounded-full mt-2 animate-scroll-dot bg-brand-500" />
      </span>
    </a>
  </section>
</template>

<style>
@keyframes float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-20px);
  }
}

@keyframes floatSlow {
  0%,
  100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-15px) rotate(2deg);
  }
}

@keyframes floatParticles {
  0%,
  100% {
    transform: translate(0, 0);
  }
  25% {
    transform: translate(10px, -10px);
  }
  50% {
    transform: translate(0, -20px);
  }
  75% {
    transform: translate(-10px, -10px);
  }
}

@keyframes pulse {
  0%,
  100% {
    opacity: 0.3;
    transform: scale(0.95);
  }
  50% {
    opacity: 0.8;
    transform: scale(1.05);
  }
}

@keyframes pulseSlow {
  0%,
  100% {
    opacity: 0.2;
    transform: scale(0.9);
  }
  50% {
    opacity: 0.6;
    transform: scale(1.1);
  }
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes rotateReverse {
  from {
    transform: rotate(360deg);
  }
  to {
    transform: rotate(0deg);
  }
}

@keyframes rotateSlow {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes blink {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0;
  }
}

@keyframes scrollDot {
  0%,
  100% {
    transform: translateY(0);
    opacity: 0.8;
  }
  50% {
    transform: translateY(6px);
    opacity: 0.4;
  }
}
</style>

<style scoped>
section {
  background-color: rgb(12, 12, 29);
}

.dark section {
  background-color: rgb(2, 6, 23);
}

@media (prefers-color-scheme: dark) {
  section:not(.light) {
    background-color: rgb(2, 6, 23);
  }
}




.hero-eyebrow {
  margin-bottom: 0.75rem;
  font-size: 0.875rem;
  font-weight: 600;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--color-brand-400);
}

.scroll-cue {
  position: absolute;
  bottom: 2.5rem;
  left: 50%;
  translate: -50% 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  color: var(--color-slate-400);
  opacity: 0.8;
  transition: opacity 0.3s var(--ease-out-soft), color 0.3s var(--ease-out-soft);
}

.scroll-cue:hover,
.scroll-cue:focus-visible {
  opacity: 1;
  color: var(--color-slate-200);
}

.scroll-cue-mouse {
  display: flex;
  justify-content: center;
  width: 1.5rem;
  height: 2.5rem;
  border: 2px solid var(--color-slate-600);
  border-radius: 9999px;
  transition: border-color 0.3s var(--ease-out-soft);
}

.scroll-cue:hover .scroll-cue-mouse {
  border-color: var(--color-brand-500);
}

@media (pointer: coarse), (max-height: 640px) {
  .scroll-cue {
    display: none;
  }
}

/* Cursor effect */
.cursor-after::after {
  content: "|";
  margin-left: 0.1em;
  animation: blink 1s step-end infinite;
  color: #f97316;
}

/* Efect de strălucire pentru titlu */
.glow-effect {
  text-shadow: 0 0 10px rgba(249, 115, 22, 0.5),
    0 0 20px rgba(249, 115, 22, 0.3), 0 0 30px rgba(249, 115, 22, 0.1);
  transition: text-shadow 0.5s ease;
}

/* Button styles - adaptive for dark/light themes */
.btn-primary {
  background-color: #f97316;
  color: #0f172a;
  font-weight: 500;
  padding: 0.75rem 1.5rem;
  border-radius: 0.375rem;
  transition-property: all;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 300ms;
  box-shadow: 0 10px 15px -3px rgba(249, 115, 22, 0.2);
  transform: translateY(0);
}

.btn-primary:hover {
  background-color: #ea580c;
  transform: translateY(-0.25rem);
  box-shadow: 0 20px 25px -5px rgba(249, 115, 22, 0.2);
}

.btn-primary:active {
  transform: translateY(0);
}

.dark .btn-primary {
  background-color: #f97316;
}

.dark .btn-primary:hover {
  background-color: #ea580c;
}

.btn-secondary {
  background-color: transparent;
  color: #cbd5e1;
  font-weight: 500;
  padding: 0.75rem 1.5rem;
  border-radius: 0.375rem;
  border: 1px solid #475569;
  transition-property: all;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 300ms;
  backdrop-filter: blur(4px);
  transform: translateY(0);
}

.btn-secondary:hover {
  border-color: #f97316;
  color: #f97316;
  transform: translateY(-0.25rem);
}

.btn-secondary:active {
  transform: translateY(0);
}

.dark .btn-secondary {
  border-color: #475569;
  color: #cbd5e1;
}

.dark .btn-secondary:hover {
  border-color: #f97316;
  color: #f97316;
}

/* Animations */
.animate-float {
  animation: float 8s ease-in-out infinite;
}

.animate-float-slow {
  animation: floatSlow 12s ease-in-out infinite;
}

.animate-pulse {
  animation: pulse 4s ease-in-out infinite;
}

.animate-pulse-slow {
  animation: pulseSlow 6s ease-in-out infinite;
}

.animate-rotate {
  animation: rotate 25s linear infinite;
}

.animate-rotate-slow {
  animation: rotateSlow 35s linear infinite;
}

.animate-rotate-reverse {
  animation: rotateReverse 30s linear infinite;
}

.animate-float-particles {
  animation: floatParticles 10s ease-in-out infinite;
}

.animate-float-particles-reverse {
  animation: floatParticles 12s ease-in-out infinite reverse;
}

.animate-scroll-dot {
  animation: scrollDot 1.5s ease-in-out infinite;
}


/* Background glass effect */
.backdrop-blur-lg {
  backdrop-filter: blur(12px);
}
</style>
