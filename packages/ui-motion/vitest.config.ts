import { join } from 'node:path'

import { defineConfig, type ViteUserConfig } from 'vitest/config'

const config: ViteUserConfig = defineConfig({
  // The components are read from their sources, not from their last build.
  resolve: {
    alias: {
      '@industrieh/ui-react': join(import.meta.dirname, '../ui-react/src/index.ts'),
    },
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.{ts,tsx}'],
    // First the one of the components: dialogs, strict mode, and no word in the console.
    setupFiles: ['../ui-react/tests/setup.ts', 'tests/setup.ts'],
    // As the tests of `ui-react`: as an app runs online, then in strict mode, which plays every
    // effect twice.
    projects: [
      { extends: true, test: { name: 'online' } },
      { extends: true, test: { name: 'strict', env: { STRICT: 'yes' } } },
    ],
  },
})

export default config
