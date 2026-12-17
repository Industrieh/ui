import { defineConfig, type UserConfig } from 'tsdown'

const config: UserConfig = defineConfig({
  entry: ['src/index.ts', 'src/desktop.ts'],
  format: ['esm'],
  platform: 'neutral',
  dts: true,
  clean: true,
  sourcemap: true,
  // Les composants tiennent un état : Next.js doit les charger côté navigateur.
  // Une page serveur peut les utiliser sans rien écrire.
  banner: { js: "'use client'" },
})

export default config
