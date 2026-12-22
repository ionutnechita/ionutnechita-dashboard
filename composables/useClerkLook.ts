import { inject, onMounted, readonly, ref, watch, type Ref } from 'vue'
import { clerkAppearance } from '~/utils/clerkAppearance'

type Localization = Parameters<typeof updateClerkOptions>[0]['localization']

// Each language's text for Clerk (about 60 KB each), loaded only when asked for.
const CLERK_TEXT: Record<string, () => Promise<Localization>> = {
  ro: () => import('@clerk/localizations/ro-RO').then(module => module.roRO),
  en: () => import('@clerk/localizations/en-US').then(module => module.enUS),
  de: () => import('@clerk/localizations/de-DE').then(module => module.deDE),
}

/**
 * Gives Clerk's forms the page's language and the site's colours, following
 * the theme and the language switch. The text is loaded here, by the pages that
 * show a Clerk form, so the public pages never download it. Returns true once
 * Clerk has them, so a page can hold its form back until then instead of
 * showing it in another language first.
 */
export function useClerkLook(): Readonly<Ref<boolean>> {
  const ready = ref(false)
  const isDark = inject<Ref<boolean>>('isDarkMode', ref(true))
  const { isLoaded } = useAuth()
  const { locale } = useI18n()
  let localization: Localization | undefined
  let fetched = false

  const apply = () => {
    if (!fetched || !isLoaded.value) return
    try {
      updateClerkOptions({ localization, appearance: clerkAppearance(isDark.value) })
    }
    catch {
      // Clerk keeps its own text and colours; the form still works.
    }
    ready.value = true
  }

  const load = async (code: string) => {
    try {
      localization = await (CLERK_TEXT[code] ?? CLERK_TEXT.ro!)()
    }
    catch {
      // A chunk from an older deploy can be gone: the form stays in English.
      localization = undefined
    }
    fetched = true
    apply()
  }

  onMounted(() => load(locale.value))
  watch(locale, load)
  watch([isLoaded, isDark], apply)

  return readonly(ready)
}
