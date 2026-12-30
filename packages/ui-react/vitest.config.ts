import { join } from 'node:path'

import { defineConfig, type ViteUserConfig } from 'vitest/config'

const src = (file: string) => join(import.meta.dirname, 'src', file)

const config: ViteUserConfig = defineConfig({
  // The examples of the site import the package: here, they get its sources, not its last build.
  resolve: {
    alias: {
      '@industrieh/ui-charts': join(import.meta.dirname, '../ui-charts/src/index.ts'),
      '@industrieh/ui-react/desktop': src('desktop.ts'),
      '@industrieh/ui-react/docs': src('docs.ts'),
      '@industrieh/ui-react/kit': src('kit.ts'),
      '@industrieh/ui-react': src('index.ts'),
    },
  },
  test: {
    environment: 'jsdom',
    // Vitest empties the style sheets: some tests read a size there.
    css: true,
    include: ['tests/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/tools.ts', 'tests/setup.ts'],
    // Twice: as an app runs online, then in strict mode, as most apps run while they are written.
    // React then plays every effect twice, and what an effect forgets to undo shows.
    projects: [
      { extends: true, test: { name: 'online' } },
      {
        extends: true,
        test: {
          name: 'strict',
          env: { STRICT: 'yes' },
          // The first two only look at what is drawn. The last has no component.
          exclude: ['tests/{examples,styles,lib}.test.*'],
        },
      },
    ],
  },
})

export default config
