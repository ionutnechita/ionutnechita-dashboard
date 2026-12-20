import { ref } from 'vue'
import { clerkSession } from '~/utils/clerk'

/** Signs out and goes to the home page. `failed` stays set when the visitor is still signed in. */
export function useSignOut() {
  const failed = ref(false)

  const signOut = async () => {
    failed.value = false
    try {
      const clerk = clerkSession.value?.clerk.value
      if (!clerk) throw new Error('Clerk is not loaded.')
      await clerk.signOut({ redirectUrl: '/' })
    }
    catch (error) {
      console.error('Sign-out failed:', error)
      failed.value = true
    }
  }

  return { signOut, failed }
}
