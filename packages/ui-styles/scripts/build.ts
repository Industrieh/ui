/**
 * Builds `dist/` from `tokens.json`, `accents.json`, `themes/` and `src/`.
 *
 * Colors are written once, in `tokens.json`. Everything else comes from it: the
 * CSS variables, the theme file, the Tailwind classes and the HeroUI themes.
 */
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { componentsCss } from './components.ts'
import {
  accentCss,
  accents,
  heroui,
  herouiNative,
  tailwind,
  themeFile,
  tokensCss,
} from './themes.ts'

const root = join(import.meta.dirname, '..')
const dist = join(root, 'dist')
const write = (file: string, text: string) => writeFileSync(join(dist, file), `${text.trim()}\n`)

rmSync(dist, { recursive: true, force: true })
mkdirSync(join(dist, 'accents'), { recursive: true })
cpSync(join(root, 'fonts'), join(dist, 'fonts'), { recursive: true })
cpSync(join(root, 'themes'), join(dist, 'themes'), { recursive: true })
cpSync(join(root, 'tokens.json'), join(dist, 'tokens.json'))

write('tokens.css', tokensCss())
// In a layer, so that a class of the app wins over them.
write('components.css', `@layer components {\n${componentsCss().trim()}\n}`)
// Same layer order as Tailwind. Without this line, in an app that imports this file
// before Tailwind, the resets would win over the components.
write(
  'styles.css',
  '@layer theme, base, components, utilities;\n@import "./tokens.css";\n@import "./components.css";',
)
write('tailwind.css', tailwind())
write('theme.css', themeFile())
write('heroui.css', heroui())
write('heroui-native.css', herouiNative())
for (const name of Object.keys(accents)) {
  write(`accents/${name}.css`, accentCss(name))
  write(`heroui.${name}.css`, heroui(name))
  write(`heroui-native.${name}.css`, herouiNative(name))
}
console.log(`ui-styles: dist/ ready, accents ${Object.keys(accents).join(', ')}`)
