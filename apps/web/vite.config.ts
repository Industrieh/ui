import { join } from 'node:path'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

import { apiPlugin } from './scripts/api/index.ts'
import { looksPlugin } from './scripts/looks.ts'
import { stylesPlugin } from './scripts/styles.ts'

const source = (path: string) => join(import.meta.dirname, '../../packages', path)

export default defineConfig({
  // GitHub Pages serves the site under the name of the repository: `/ui/`.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss(), apiPlugin(), looksPlugin(), stylesPlugin()],
  resolve: {
    // The components are read from their sources, not from their last build.
    alias: [
      { find: /^@industrieh\/ui-charts$/, replacement: source('ui-charts/src/index.ts') },
      { find: /^@industrieh\/ui-motion$/, replacement: source('ui-motion/src/index.ts') },
      { find: /^@industrieh\/ui-react$/, replacement: source('ui-react/src/index.ts') },
      { find: /^@industrieh\/ui-react\/kit$/, replacement: source('ui-react/src/kit.ts') },
      { find: /^@industrieh\/ui-react\/desktop$/, replacement: source('ui-react/src/desktop.ts') },
      { find: /^@industrieh\/ui-react\/docs$/, replacement: source('ui-react/src/docs.ts') },
    ],
  },
})
