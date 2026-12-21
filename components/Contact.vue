<script setup lang="ts">
import SectionHeading from "~/components/site/SectionHeading.vue";
import SocialLinks from "~/components/site/SocialLinks.vue";
import { ref } from "vue";
import { profile } from "#shared/content";

defineOptions({ name: "ContactSection" });

type StatusKind = "info" | "error";

const formData = ref({
  name: "",
  email: "",
  subject: "",
  message: "",
});

const status = ref<{ kind: StatusKind; text: string } | null>(null);
const sectionRef = ref<HTMLElement | null>(null);
useReveal(sectionRef);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEFAULT_SUBJECT = "Mesaj de pe ionutnechita.ro";
// Mail clients and browsers truncate very long mailto links.
const MAX_MAILTO_LENGTH = 1900;

const buildMailto = (): string => {
  const { name, email, subject, message } = formData.value;
  const body = `${message.trim()}\n\n--\n${name.trim()} <${email.trim()}>`;
  const query = new URLSearchParams();
  query.set("subject", subject.trim() || DEFAULT_SUBJECT);
  query.set("body", body.replace(/\r?\n/g, "\r\n"));
  // URLSearchParams encodes spaces as "+", which mail clients show literally.
  return `mailto:${profile.email}?${query.toString().replace(/\+/g, "%20")}`;
};

// The form never sends anything: it hands a prefilled message to the visitor's
// own email application, and says so.
const handleSubmit = () => {
  const { name, email, message } = formData.value;
  if (!name.trim() || !email.trim() || !message.trim()) {
    status.value = {
      kind: "error",
      text: "Te rog completează toate câmpurile obligatorii.",
    };
    return;
  }
  if (!EMAIL_PATTERN.test(email.trim())) {
    status.value = {
      kind: "error",
      text: "Adresa de email nu pare validă.",
    };
    return;
  }
  const href = buildMailto();
  if (href.length > MAX_MAILTO_LENGTH) {
    status.value = {
      kind: "error",
      text: "Mesajul este prea lung pentru a fi pregătit automat. Scurtează-l sau scrie direct la " +
        profile.email +
        ".",
    };
    return;
  }
  status.value = {
    kind: "info",
    text: "Se deschide aplicația ta de email cu mesajul pregătit. Mesajul nu a fost trimis încă: apasă butonul de trimitere din aplicația de email. Dacă nu se deschide nimic, scrie-mi la " +
      profile.email +
      ".",
  };
  window.location.href = href;
};
</script>

<template>
  <section
    id="contact"
    ref="sectionRef"
    class="py-16 md:py-24 relative overflow-hidden bg-site text-site-fg"
  >
    <!-- Background decorative elements -->
    <div class="absolute inset-0 z-0">
      <div
        class="absolute top-1/4 right-10 w-72 h-72 rounded-full opacity-15 blur-3xl"
        style="
          background: radial-gradient(
            circle,
            rgba(249, 115, 22, 0.2) 0%,
            transparent 70%
          );
        "
      />
      <div
        class="absolute bottom-1/4 left-10 w-96 h-96 rounded-full opacity-10 blur-3xl"
        style="
          background: radial-gradient(
            circle,
            rgba(99, 102, 241, 0.2) 0%,
            transparent 70%
          );
        "
      />
    </div>

    <div class="container mx-auto px-6 relative z-10">
      <SectionHeading title="Contact">
        Ai un proiect interesant sau o oportunitate de colaborare? Hai să discutăm despre cum putem lucra împreună pentru a transforma ideile în realitate.
      </SectionHeading>

      <div
        class="grid grid-cols-1 lg:grid-cols-2 items-start gap-6 lg:gap-12 max-w-6xl mx-auto"
      >
        <!-- Contact Information -->
        <div
          class="contact-info-card"
data-reveal="left" data-reveal-delay="200"
        >
          <h3
            class="text-2xl font-bold mb-8 text-site-strong relative inline-block after-line"
          >
            Informații de contact
          </h3>

          <div class="space-y-8">
            <!-- Email -->
            <div class="flex items-start contact-info-item">
              <div class="info-icon-container">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  style="color: #f97316"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <div>
                <h4
                  class="text-site-fg font-semibold mb-1"
                >
                  Email
                </h4>
                <a :href="`mailto:${profile.email}`" class="info-link">
                  {{ profile.email }}
                </a>
              </div>
            </div>

            <!-- Phone -->
            <div class="flex items-start contact-info-item">
              <div class="info-icon-container">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  style="color: #f97316"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
              </div>
              <div>
                <h4
                  class="text-site-fg font-semibold mb-1"
                >
                  Telefon
                </h4>
                <a :href="profile.phoneHref" class="info-link">
                  {{ profile.phone }}
                </a>
              </div>
            </div>

            <!-- Location -->
            <div class="flex items-start contact-info-item">
              <div class="info-icon-container">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  style="color: #f97316"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>
              <div>
                <h4
                  class="text-site-fg font-semibold mb-1"
                >
                  Locație
                </h4>
                <p class="text-site-muted">
                  {{ profile.location }}
                </p>
              </div>
            </div>
          </div>

          <!-- Social media links -->
          <div class="mt-12">
            <h4 class="text-site-fg font-semibold mb-5">
              Urmărește-mă
            </h4>
            <SocialLinks variant="boxed" />
          </div>

          <!-- Decoration dots -->
          <div
            class="absolute -top-2 -right-2 w-4 h-4 rounded-full"
            style="background-color: rgba(249, 115, 22, 0.4)"
          />
          <div
            class="absolute -bottom-2 -left-2 w-4 h-4 rounded-full"
            style="background-color: rgba(99, 102, 241, 0.4)"
          />
        </div>

        <!-- Contact Form -->
        <div
          class="contact-form-card"
data-reveal="right" data-reveal-delay="300"
        >
          <h3
            class="text-2xl font-bold mb-8 text-site-strong relative inline-block after-line"
          >
            Trimite un mesaj
          </h3>

          <form class="space-y-5" @submit.prevent="handleSubmit">
            <div class="form-group">
              <label for="name" class="form-label">Nume</label>
              <input
                id="name"
                v-model="formData.name"
                type="text"
                required
                autocomplete="name"
                class="form-input"
                placeholder="Numele tău"
              >
            </div>

            <div class="form-group">
              <label for="email" class="form-label">Email</label>
              <input
                id="email"
                v-model="formData.email"
                type="email"
                required
                autocomplete="email"
                class="form-input"
                placeholder="Adresa ta de email"
              >
            </div>

            <div class="form-group">
              <label for="subject" class="form-label">Subiect</label>
              <input
                id="subject"
                v-model="formData.subject"
                type="text"
                class="form-input"
                placeholder="Subiectul mesajului"
              >
            </div>

            <div class="form-group">
              <label for="message" class="form-label">Mesaj</label>
              <textarea
                id="message"
                v-model="formData.message"
                required
                rows="5"
                class="form-input resize-none"
                placeholder="Detaliile mesajului tău"
              />
            </div>

            <button type="submit" class="submit-button">
              Pregătește mesajul în aplicația de email
            </button>
            <p class="text-sm text-site-muted">
              Formularul nu trimite mesajul direct: deschide aplicația ta de
              email cu textul completat, iar tu îl trimiți de acolo.
            </p>

            <!-- Form status message -->
            <div
              v-if="status"
              class="form-message"
              :class="status.kind === 'error' ? 'error-message' : 'info-message'"
              :role="status.kind === 'error' ? 'alert' : 'status'"
            >
              {{ status.text }}
            </div>
          </form>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>

/* Animation for title */
/* Card styling */
.contact-info-card,
.contact-form-card {
  background-color: var(--site-raised);
  border-radius: 0.5rem;
  padding: 2rem;
  border: 1px solid var(--site-line);
  position: relative;
  backdrop-filter: blur(10px);
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  overflow: hidden;
}

.contact-info-card:hover,
.contact-form-card:hover {
  border-color: rgba(249, 115, 22, 0.3);
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
}

/* After line effect for headings */
.after-line::after {
  content: "";
  position: absolute;
  bottom: -10px;
  left: 0;
  width: 60px;
  height: 2px;
  background: linear-gradient(90deg, #f97316, transparent);
  transition: width 0.3s ease;
}

.contact-info-card:hover .after-line::after,
.contact-form-card:hover .after-line::after {
  width: 100px;
}

/* Contact info items */
.contact-info-item {
  transition: transform 0.3s ease;
}

.contact-info-item:hover {
  transform: translateX(5px);
}

.info-icon-container {
  background-color: rgba(249, 115, 22, 0.1);
  padding: 0.75rem;
  border-radius: 0.5rem;
  margin-right: 1rem;
  transition: all 0.3s ease;
}

.contact-info-item:hover .info-icon-container {
  background-color: rgba(249, 115, 22, 0.2);
}

.info-link {
  color: var(--site-muted);
  transition: all 0.3s ease;
}

.info-link:hover {
  color: #f97316;
}








/* Form styling */
.form-group {
  position: relative;
}

.form-label {
  display: block;
  color: var(--site-fg);
  margin-bottom: 0.5rem;
  font-weight: 500;
  transition: color 0.3s ease;
}

.form-group:focus-within .form-label {
  color: #f97316;
}

.form-input {
  width: 100%;
  padding: 0.75rem 1rem;
  background-color: var(--site-sunken);
  border: 1px solid var(--site-line);
  border-radius: 0.375rem;
  color: var(--site-fg);
  transition: all 0.3s ease;
}

.form-input:focus {
  outline: none;
  border-color: #f97316;
  box-shadow: 0 0 0 2px rgba(249, 115, 22, 0.2);
}

.form-input::placeholder {
  color: var(--site-muted);
}

/* Submit button */
.submit-button {
  width: 100%;
  background-color: #f97316;
  color: #0f172a;
  font-weight: 500;
  padding: 0.75rem 1.5rem;
  border-radius: 0.375rem;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.submit-button::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    130deg,
    transparent,
    rgba(255, 255, 255, 0.2),
    transparent
  );
  transform: translateX(-100%);
  transition: transform 0.5s ease;
}

.submit-button:not(:disabled):hover {
  background-color: #ea580c;
  transform: translateY(-2px);
  box-shadow: 0 10px 15px -3px rgba(249, 115, 22, 0.2);
}

.submit-button:hover::before {
  transform: translateX(100%);
}

.submit-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

/* Form status messages */
.form-message {
  margin-top: 1rem;
  padding: 1rem;
  border-radius: 0.375rem;
  display: flex;
  align-items: center;
  animation: slideIn 0.3s ease forwards;
}

.info-message {
  background-color: rgba(59, 130, 246, 0.1);
  color: #1e3a8a;
  border: 1px solid rgba(59, 130, 246, 0.3);
}

.error-message {
  background-color: rgba(220, 38, 38, 0.08);
  color: #991b1b;
  border: 1px solid rgba(220, 38, 38, 0.3);
}

/* Keyframe animations */
@keyframes slideIn {
  0% {
    opacity: 0;
    transform: translateY(-10px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Media queries for responsive design */
@media (max-width: 768px) {
  .contact-info-card,
  .contact-form-card {
    padding: 1.5rem;
  }
}
:global(.dark) .info-message {
  background-color: rgba(59, 130, 246, 0.15);
  color: #bfdbfe;
}

:global(.dark) .error-message {
  background-color: rgba(220, 38, 38, 0.2);
  color: #fca5a5;
}
</style>
