import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const source = (path: string) => fileURLToPath(new URL(`../../packages/${path}`, import.meta.url))

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // The gallery reads the sources: a change shows without rebuilding.
    alias: [
      { find: /^@industrieh\/ui-react$/, replacement: source('ui-react/src/index.ts') },
      { find: /^@industrieh\/ui-react\/desktop$/, replacement: source('ui-react/src/desktop.ts') },
    ],
  },
})
