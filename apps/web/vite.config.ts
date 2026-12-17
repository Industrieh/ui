import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const source = (path: string) => fileURLToPath(new URL(`../../packages/${path}`, import.meta.url))

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // La galerie lit les sources : une modification se voit sans reconstruire.
    alias: [
      { find: /^@industrieh\/ui-react$/, replacement: source('ui-react/src/index.ts') },
      { find: /^@industrieh\/ui-react\/desktop$/, replacement: source('ui-react/src/desktop.ts') },
    ],
  },
})
