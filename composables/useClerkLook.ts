import { inject, onMounted, readonly, ref, watch, type Ref } from 'vue'
import { clerkAppearance } from '~/utils/clerkAppearance'

type Localization = Parameters<typeof updateClerkOptions>[0]['localization']

/**
 * Gives Clerk's forms the site's language and colours, following the theme.
 * The Romanian text (about 68 KB) is loaded here, by the pages that show a
 * Clerk form, so the public pages never download it. Returns true once Clerk
 * has them, so a page can hold its form back until then instead of showing
 * it in English first.
 */
export function useClerkLook(): Readonly<Ref<boolean>> {
  const ready = ref(false)
  const isDark = inject<Ref<boolean>>('isDarkMode', ref(true))
  const { isLoaded } = useAuth()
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

  onMounted(async () => {
    try {
      localization = (await import('@clerk/localizations/ro-RO')).roRO
    }
    catch {
      // A chunk from an older deploy can be gone: the form stays in English.
    }
    fetched = true
    apply()
  })
  watch([isLoaded, isDark], apply)

  return readonly(ready)
}
