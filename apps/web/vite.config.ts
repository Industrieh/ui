import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

import { apiPlugin } from './scripts/api.ts'

const source = (path: string) => fileURLToPath(new URL(`../../packages/${path}`, import.meta.url))

export default defineConfig({
  // GitHub Pages serves the site under the name of the repository: `/ui/`.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss(), apiPlugin()],
  resolve: {
    // The site reads the sources: a change shows without rebuilding.
    alias: [
      { find: /^@industrieh\/ui-react$/, replacement: source('ui-react/src/index.ts') },
      { find: /^@industrieh\/ui-react\/desktop$/, replacement: source('ui-react/src/desktop.ts') },
    ],
  },
})
