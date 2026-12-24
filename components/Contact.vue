<script setup lang="ts">
import SectionHeading from "~/components/site/SectionHeading.vue";
import SocialLinks from "~/components/site/SocialLinks.vue";
import ContactIcon from "~/components/site/ContactIcon.vue";
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { profile } from "#shared/content";
import {
  contactErrors,
  mailtoLink,
  MAX_MAILTO_LENGTH,
  type ContactErrors,
  type ContactField,
  type ContactMessage,
} from "~/utils/contactForm";

defineOptions({ name: "ContactSection" });

const { t, locale } = useI18n();
// The example of an address, in the error for one that does not look valid.
const EXAMPLE_ADDRESS: Record<string, string> = { ro: "nume@exemplu.ro", en: "name@example.com", de: "name@beispiel.de" };
const errorText = (field: ContactField) => {
  const error = errors.value[field];
  if (!error) return "";
  const text = t(`contact.errors.${error}`);
  return error === "emailInvalid" ? `${text} ${EXAMPLE_ADDRESS[locale.value] ?? EXAMPLE_ADDRESS.en}.` : text;
};

type StatusKind = "info" | "error";

const formData = ref<ContactMessage>({
  name: "",
  email: "",
  subject: "",
  message: "",
});

const status = ref<{ kind: StatusKind; text: string } | null>(null);
const errors = ref<ContactErrors>({});
// Errors show from the first try to send, then follow every keystroke.
const tried = ref(false);
const sectionRef = ref<HTMLElement | null>(null);
const formRef = ref<HTMLFormElement | null>(null);
useReveal(sectionRef);

watch(formData, (form) => {
  if (tried.value) errors.value = contactErrors(form);
}, { deep: true });

const errorId = (field: ContactField) => `contact-${field}-error`;
const fieldAttrs = (field: ContactField) => errors.value[field]
  ? { "aria-invalid": "true" as const, "aria-describedby": errorId(field) }
  : {};

// The form never sends anything: it hands a prefilled message to the visitor's
// own email application, and says so.
const handleSubmit = async () => {
  tried.value = true;
  errors.value = contactErrors(formData.value);
  const first = (Object.keys(errors.value) as ContactField[])[0];
  if (first) {
    status.value = null;
    await nextTick();
    formRef.value?.querySelector<HTMLElement>(`#${first}`)?.focus();
    return;
  }
  const href = mailtoLink(profile.email, formData.value, t("contact.defaultSubject"));
  if (href.length > MAX_MAILTO_LENGTH) {
    status.value = {
      kind: "error",
      text: `${t("contact.tooLong")} ${profile.email}.`,
    };
    return;
  }
  status.value = {
    kind: "info",
    text: `${t("contact.opening")} ${profile.email}.`,
  };
  window.location.href = href;
};

// The address in two parts, for a line break after the @.
// The card in the page's language: its location and the site's address.
const cardHref = computed(() => (locale.value === "ro" ? "/contact.vcf" : `/contact.vcf?lang=${locale.value}`));

const at = profile.email.lastIndexOf("@");
const emailUser = profile.email.slice(0, at);
const emailDomain = profile.email.slice(at + 1);

// Copying the address helps a visitor whose browser has no email application.
const canCopy = ref(false);
const copied = ref(false);
let copiedTimer: ReturnType<typeof setTimeout> | undefined;
onMounted(() => {
  canCopy.value = typeof navigator.clipboard?.writeText === "function";
});
onBeforeUnmount(() => clearTimeout(copiedTimer));
const copyEmail = async () => {
  try {
    await navigator.clipboard.writeText(profile.email);
  } catch {
    return;
  }
  copied.value = true;
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => (copied.value = false), 2500);
};
</script>

<template>
  <section
    id="contact"
    ref="sectionRef"
    class="py-16 md:py-24 relative overflow-x-clip bg-site text-site-fg"
  >

    <div class="container mx-auto px-6 relative z-10">
      <SectionHeading :title="t('contact.title')">
        {{ t("contact.lead") }}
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
            {{ t("contact.details") }}
          </h3>

          <div class="space-y-8">
            <!-- Email -->
            <div class="flex items-start contact-info-item">
              <div class="info-icon-container">
                <ContactIcon name="email" class="h-6 w-6" />
              </div>
              <!-- min-w-0: the address may wrap in its column, not push it out. -->
              <div class="min-w-0">
                <h4
                  class="text-site-fg font-semibold mb-1"
                >
                  {{ t("contact.email") }}
                </h4>
                <!-- On a narrow phone the address breaks after the @ first. -->
                <a :href="`mailto:${profile.email}`" class="info-link">{{ emailUser }}@<wbr>{{ emailDomain }}</a>
                <button
                  v-if="canCopy"
                  type="button"
                  class="copy-button print-hidden"
                  @click="copyEmail"
                >
                  {{ copied ? t("contact.copied") : t("contact.copy") }}
                </button>
                <span class="sr-only" aria-live="polite">{{ copied ? t("contact.copiedAnnounce") : "" }}</span>
              </div>
            </div>

            <!-- Phone -->
            <div class="flex items-start contact-info-item">
              <div class="info-icon-container">
                <ContactIcon name="phone" class="h-6 w-6" />
              </div>
              <div>
                <h4
                  class="text-site-fg font-semibold mb-1"
                >
                  {{ t("contact.phone") }}
                </h4>
                <a :href="profile.phoneHref" class="info-link">
                  {{ profile.phone }}
                </a>
              </div>
            </div>

            <!-- Location -->
            <div class="flex items-start contact-info-item">
              <div class="info-icon-container">
                <ContactIcon name="location" class="h-6 w-6" />
              </div>
              <div>
                <h4
                  class="text-site-fg font-semibold mb-1"
                >
                  {{ t("contact.location") }}
                </h4>
                <p class="text-site-muted">
                  {{ t("profile.location") }}
                </p>
              </div>
            </div>
          </div>

          <!-- The same details as a card for the phone's contacts. -->
          <a :href="cardHref" download="ionut-nechita.vcf" class="save-contact print-hidden">
            <svg
              class="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3v12" />
              <path d="m7 10 5 5 5-5" />
              <path d="M5 21h14" />
            </svg>
            {{ t("contact.save") }}
          </a>

          <!-- Social media links -->
          <div class="mt-12">
            <h4 class="text-site-fg font-semibold mb-5">
              {{ t("contact.follow") }}
            </h4>
            <SocialLinks variant="boxed" />
          </div>
        </div>

        <!-- Contact Form -->
        <div
          class="contact-form-card print-hidden"
data-reveal="right" data-reveal-delay="300"
        >
          <h3
            class="text-2xl font-bold mb-8 text-site-strong relative inline-block after-line"
          >
            {{ t("contact.send") }}
          </h3>

          <form ref="formRef" class="space-y-5" novalidate @submit.prevent="handleSubmit">
            <div class="form-group">
              <label for="name" class="form-label">{{ t("contact.name") }}</label>
              <input
                id="name"
                v-model="formData.name"
                type="text"
                required
                autocomplete="name"
                class="form-input"
                :placeholder="t('contact.namePlaceholder')"
                v-bind="fieldAttrs('name')"
              >
              <p v-if="errors.name" :id="errorId('name')" class="field-error">{{ errorText("name") }}</p>
            </div>

            <div class="form-group">
              <label for="email" class="form-label">{{ t("contact.email") }}</label>
              <input
                id="email"
                v-model="formData.email"
                type="email"
                required
                autocomplete="email"
                inputmode="email"
                class="form-input"
                :placeholder="t('contact.emailPlaceholder')"
                v-bind="fieldAttrs('email')"
              >
              <p v-if="errors.email" :id="errorId('email')" class="field-error">{{ errorText("email") }}</p>
            </div>

            <div class="form-group">
              <label for="subject" class="form-label">{{ t("contact.subject") }} <span class="form-optional">{{ t("contact.optional") }}</span></label>
              <input
                id="subject"
                v-model="formData.subject"
                type="text"
                class="form-input"
                :placeholder="t('contact.subjectPlaceholder')"
              >
            </div>

            <div class="form-group">
              <label for="message" class="form-label">{{ t("contact.message") }}</label>
              <textarea
                id="message"
                v-model="formData.message"
                required
                rows="5"
                class="form-input resize-y"
                :placeholder="t('contact.messagePlaceholder')"
                v-bind="fieldAttrs('message')"
              />
              <p v-if="errors.message" :id="errorId('message')" class="field-error">{{ errorText("message") }}</p>
            </div>

            <button type="submit" class="submit-button">
              {{ t("contact.submit") }}
            </button>
            <p class="text-sm text-site-muted">
              {{ t("contact.note") }}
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
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  overflow: hidden;
}

/* Side by side, the details stay in view while the visitor fills in the
   longer form. (The section clips with overflow-x: clip, which, unlike
   overflow: hidden, does not stop sticky positioning.) */
@media (min-width: 1024px) {
  .contact-info-card {
    position: sticky;
    top: 6rem;
  }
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
  /* At least 24 pixels tall, for a finger (WCAG 2.5.8). */
  display: inline-block;
  line-height: 1.5rem;
  color: var(--site-muted);
  overflow-wrap: anywhere;
  transition: all 0.3s ease;
}

.info-link:hover {
  color: var(--site-accent);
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
  color: var(--site-accent);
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

/* A transparent outline, not none: Windows' high contrast mode drops the
   box-shadow and draws this outline in its own colour instead. */
.form-input:focus {
  outline: 2px solid transparent;
  outline-offset: 2px;
  border-color: var(--site-accent);
  box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.35);
}

.form-input::placeholder {
  color: var(--site-muted);
}

.form-optional {
  color: var(--site-muted);
  font-weight: 400;
  font-size: 0.875rem;
}

.form-input[aria-invalid="true"] {
  border-color: #dc2626;
}

.form-input[aria-invalid="true"]:focus {
  box-shadow: 0 0 0 2px rgba(220, 38, 38, 0.25);
}

.field-error {
  margin-top: 0.375rem;
  font-size: 0.875rem;
  color: #b91c1c;
}

.dark .field-error {
  color: #fca5a5;
}

.copy-button {
  display: block;
  min-height: 1.5rem;
  font-size: 0.8125rem;
  color: var(--site-muted);
  text-decoration: underline;
  text-underline-offset: 3px;
  transition: color 0.2s ease;
}

.copy-button:hover {
  color: var(--site-accent);
}

/* Save the contact: a quiet outline button, below the details it saves. */
.save-contact {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 2rem;
  padding: 0.5rem 0.875rem;
  border: 1px solid var(--site-line-strong);
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--site-fg);
  transition: color 0.2s ease, border-color 0.2s ease;
}

.save-contact:hover {
  color: var(--site-accent);
  border-color: var(--site-accent);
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
.dark .info-message {
  background-color: rgba(59, 130, 246, 0.15);
  color: #bfdbfe;
}

.dark .error-message {
  background-color: rgba(220, 38, 38, 0.2);
  color: #fca5a5;
}

/* Windows' high contrast mode drops the fill: a border keeps the shape of the button. */
@media (forced-colors: active) {
  .submit-button {
    border: 1px solid ButtonText;
  }
}
</style>
