import { fileURLToPath } from 'node:url'

import { defineConfig, type ViteUserConfig } from 'vitest/config'

const src = (file: string) => fileURLToPath(new URL(`src/${file}`, import.meta.url))

const config: ViteUserConfig = defineConfig({
  // The examples of the site import the package: here, they get its sources, not its last build.
  resolve: {
    alias: {
      '@industrieh/ui-react/desktop': src('desktop.ts'),
      '@industrieh/ui-react': src('index.ts'),
    },
  },
  test: { environment: 'jsdom', include: ['tests/**/*.test.tsx'], setupFiles: ['tests/setup.ts'] },
})

export default config
