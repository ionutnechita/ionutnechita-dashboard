import { defineConfig } from 'vitest/config'

// Needs a build in .output and Firefox or Chrome: npm run build && npm run test:e2e
export default defineConfig({
  test: {
    include: ['tests/e2e/**/*.e2e.ts'],
    testTimeout: 60_000,
    hookTimeout: 60_000,
    fileParallelism: false,
  },
})
