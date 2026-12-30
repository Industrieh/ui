import { defineConfig, type UserConfig } from 'tsdown'

const config: UserConfig = defineConfig({
  entry: ['src/index.ts', 'src/desktop.ts', 'src/docs.ts', 'src/kit.ts'],
  format: ['esm'],
  platform: 'neutral',
  dts: true,
  clean: true,
  sourcemap: true,
  // The components hold state: Next.js has to load them in the browser.
  // A server page can use them without adding anything.
  banner: { js: "'use client'" },
})

export default config
