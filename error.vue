<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { clearError } from '#app'
import type { NuxtError } from '#app'

const props = defineProps<{ error?: NuxtError }>()

// Same key and default as ThemeProvider (error.vue renders outside it).
const THEME_KEY = 'darkMode'
const isDark = ref(true)

const handleThemeToggle = () => {
    isDark.value = !isDark.value
    document.documentElement.classList.toggle('dark', isDark.value)
    try {
        localStorage.setItem(THEME_KEY, isDark.value ? 'dark' : 'light')
    } catch {
        // Storage can be blocked; the toggle still works for this page.
    }
}

onMounted(() => {
    try {
        isDark.value = localStorage.getItem(THEME_KEY) !== 'light'
    } catch {
        isDark.value = true
    }
    document.documentElement.classList.toggle('dark', isDark.value)
})

const statusCode = () => props.error?.statusCode || 404

const getErrorTitle = () => {
    switch (statusCode()) {
        case 404:
            return 'Pagina nu a fost găsită'
        case 403:
            return 'Acces interzis'
        case 401:
            return 'Autentificare necesară'
        case 500:
            return 'Eroare internă'
        default:
            return 'A apărut o eroare'
    }
}

const getErrorDescription = () => {
    switch (statusCode()) {
        case 404:
            return 'Pagina căutată a fost mutată, ștearsă sau nu este disponibilă momentan.'
        case 500:
            return 'Serverul a întâmpinat o eroare internă și nu a putut procesa cererea.'
        case 403:
            return 'Nu ai permisiunea de a accesa această resursă.'
        case 401:
            return 'Trebuie să te autentifici pentru a accesa această resursă.'
        default:
            return 'A apărut o eroare la procesarea cererii. Încearcă din nou mai târziu.'
    }
}

const handleError = () => {
    clearError({ redirect: '/' })
}

useHead({ title: () => `Eroare ${props.error?.statusCode ?? 500}` });
</script>

<template>
    <main class="error-container" :class="{ 'dark-mode': isDark }">
        <!-- Theme toggle button in the top-right corner -->
        <div class="absolute top-4 right-4">
            <button class="theme-toggle-btn" aria-label="Schimbă tema" @click="handleThemeToggle">
                <!-- Icon for dark mode (visible in light mode) -->
                <svg
v-if="!isDark" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"
                    fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                    class="icon">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>

                <!-- Icon for light mode (visible in dark mode) -->
                <svg
v-else xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon">
                    <circle cx="12" cy="12" r="5" />
                    <line x1="12" y1="1" x2="12" y2="3" />
                    <line x1="12" y1="21" x2="12" y2="23" />
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                    <line x1="1" y1="12" x2="3" y2="12" />
                    <line x1="21" y1="12" x2="23" y2="12" />
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
            </button>
        </div>

        <div class="error-content">
            <div class="error-status">
                <h1 class="error-code">{{ error?.statusCode || '404' }}</h1>
                <div class="error-divider" />
                <h2 class="error-message">{{ getErrorTitle() }}</h2>
            </div>

            <p class="error-description">
                {{ getErrorDescription() }}
            </p>

            <div class="error-actions">
                <button
:class="[
                    'error-button',
                    { 'error-button-dark': isDark }
                ]" @click="handleError">
                    Înapoi la pagina principală
                </button>
            </div>
        </div>
    </main>
</template>

<style scoped>
.error-container {
    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 100vh;
    padding: 2rem;
    background-color: var(--background);
    color: var(--foreground);
    transition: background-color 0.3s ease, color 0.3s ease;
}

.error-content {
    max-width: 600px;
    text-align: center;
    animation: fadeIn 0.5s ease-in-out;
}

/* Theme toggle button styles */
.theme-toggle-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    border-radius: 0.5rem;
    background-color: var(--secondary);
    color: var(--secondary-foreground);
    transition: all 0.3s ease;
    border: none;
    cursor: pointer;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.theme-toggle-btn:hover {
    background-color: var(--muted);
    transform: translateY(-2px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.theme-toggle-btn:focus-visible {
    outline: 2px solid var(--ring);
    outline-offset: 2px;
}

.error-status {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 2rem;
    flex-wrap: wrap;
}

.error-code {
    font-size: 6rem;
    font-weight: 700;
    color: var(--primary);
    margin: 0;
    line-height: 1;
    text-shadow: 0 0 10px color-mix(in oklab, var(--primary) 30%, transparent);
}

.error-divider {
    height: 60px;
    width: 2px;
    background-color: var(--border);
    margin: 0 1.5rem;
}

.error-message {
    font-size: 1.75rem;
    font-weight: 500;
    color: var(--foreground);
    margin: 0;
}

.error-description {
    font-size: 1.125rem;
    color: var(--muted-foreground);
    margin-bottom: 2.5rem;
    line-height: 1.6;
}

.error-actions {
    display: flex;
    justify-content: center;
}

/* Button with black background in light theme */
.error-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    white-space: nowrap;
    border-radius: 0.375rem;
    font-size: 1rem;
    font-weight: 500;
    height: 2.75rem;
    padding-left: 1.5rem;
    padding-right: 1.5rem;
    background-color: #000000;
    /* Black for light theme */
    color: #ffffff;
    /* White text for contrast */
    transition: all 0.3s ease;
    border: none;
    cursor: pointer;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

/* Button with white background in dark theme */
.error-button-dark {
    background-color: #ffffff;
    /* White for dark theme */
    color: #000000;
    /* Black text for contrast */
    box-shadow: 0 0 10px rgba(255, 255, 255, 0.4);
}

.error-button:hover {
    background-color: #333333;
    /* Dark gray for hover in light theme */
    transform: translateY(-2px);
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
}

.error-button-dark:hover {
    background-color: #f0f0f0;
    /* Light gray for hover in dark theme */
    box-shadow: 0 0 15px rgba(255, 255, 255, 0.6);
}

/* Animation for error page */
@keyframes fadeIn {
    0% {
        opacity: 0;
        transform: translateY(20px);
    }

    100% {
        opacity: 1;
        transform: translateY(0);
    }
}

/* Responsive adjustments */
@media (max-width: 640px) {
    .error-status {
        flex-direction: column;
        gap: 1rem;
    }

    .error-divider {
        height: 2px;
        width: 80px;
        margin: 0.5rem 0;
    }

    .error-code {
        font-size: 5rem;
    }

    .error-message {
        font-size: 1.5rem;
    }
}
</style>
