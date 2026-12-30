import { defineConfig, type UserConfig } from 'tsdown'

const common: UserConfig = {
  format: ['esm'],
  platform: 'neutral',
  dts: true,
  sourcemap: true,
}

const config: UserConfig[] = defineConfig([
  // The charts hold state: Next.js has to load them in the browser.
  { ...common, entry: ['src/index.ts'], clean: true, banner: { js: "'use client'" } },
  // Only functions: they run anywhere, on a server and in React Native too.
  { ...common, entry: ['src/core.ts'], clean: false },
])

export default config
