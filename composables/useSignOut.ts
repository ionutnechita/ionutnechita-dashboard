import { ref } from 'vue'

/** Signs out and goes to the home page. `failed` stays set when the visitor is still signed in. */
export function useSignOut() {
  const clerk = useClerk()
  const failed = ref(false)

  const signOut = async () => {
    failed.value = false
    try {
      await clerk.value?.signOut({ redirectUrl: '/' })
    }
    catch (error) {
      console.error('Sign-out failed:', error)
      failed.value = true
    }
  }

  return { signOut, failed }
}
