// Earlier versions kept personal data here and never removed it at sign-out.
const OLD_KEYS = ['userData', 'orgName', 'authRedirect']

export default defineNuxtPlugin(() => {
  try {
    for (const key of OLD_KEYS) localStorage.removeItem(key)
  } catch {
    // Storage can be blocked; then there is nothing to remove either.
  }
})
