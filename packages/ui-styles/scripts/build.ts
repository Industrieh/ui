/**
 * Fabrique `dist/` à partir de `tokens.json`, `accents.json` et `src/`.
 *
 * Les couleurs ne sont écrites qu'une fois, dans `tokens.json`. Tout le reste en
 * découle : les variables CSS, le thème Tailwind et les thèmes HeroUI.
 */
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { accentCss, accents, heroui, herouiNative, tailwind, tokensCss } from './themes.ts'

const root = join(import.meta.dir, '..')
const dist = join(root, 'dist')
const write = (file: string, text: string) => writeFileSync(join(dist, file), `${text.trim()}\n`)

rmSync(dist, { recursive: true, force: true })
mkdirSync(join(dist, 'accents'), { recursive: true })
cpSync(join(root, 'fonts'), join(dist, 'fonts'), { recursive: true })
cpSync(join(root, 'tokens.json'), join(dist, 'tokens.json'))

write('tokens.css', tokensCss())
write(
  'components.css',
  `@layer components {\n${readFileSync(join(root, 'src/components.css'), 'utf8').trim()}\n}`,
)
// L'ordre des couches est celui de Tailwind. Sans cette ligne, une app qui importe
// ce fichier avant Tailwind verrait ses remises à zéro passer devant les composants.
write(
  'styles.css',
  '@layer theme, base, components, utilities;\n@import "./tokens.css";\n@import "./components.css";',
)
write('tailwind.css', tailwind())
write('heroui.css', heroui())
write('heroui-native.css', herouiNative())
for (const name of Object.keys(accents)) {
  write(`accents/${name}.css`, accentCss(name))
  write(`heroui.${name}.css`, heroui(name))
  write(`heroui-native.${name}.css`, herouiNative(name))
}
console.log(`ui-styles : dist/ prêt, accents ${Object.keys(accents).join(', ')}`)
