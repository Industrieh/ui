import accentsJson from '../accents.json'
import tokens from '../tokens.json'

export type Theme = 'dark' | 'light'
type Palette = Record<string, string>
interface Accent {
  usage: string
  dark: Palette
  light: Palette
}

export const accents: Record<string, Accent> = accentsJson

/** Les couleurs d'un thème, avec l'accent d'une app s'il y en a un. */
export function palette(theme: Theme, accent?: string): Palette {
  const base = Object.fromEntries(tokens.color.tokens.map((t) => [t.name, t.value[theme]]))
  return accent ? { ...base, ...accents[accent]?.[theme] } : base
}

const sizes = [tokens.spacing, tokens.radius, tokens.tailles, tokens.temps].flatMap((g) => g.tokens)

const lines = (entries: [string, string][], pad = '  ') =>
  entries.map(([name, value]) => `${pad}--${name}: ${value};`).join('\n')

const prefixed = (colors: Palette, pad?: string) =>
  lines(
    Object.entries(colors).map(([name, value]) => [`ih-${name}`, value]),
    pad,
  )

const GENERATED = '/* Fichier généré par scripts/build.ts. Modifier tokens.json. */'

/** Une règle par thème : choisi par l'app, ou celui de l'ordinateur. */
function themes(colors: (theme: Theme) => Palette, scheme = true): string {
  const block = (theme: Theme, pad: string) =>
    `${scheme ? `${pad}color-scheme: ${theme};\n` : ''}${prefixed(colors(theme), pad)}`
  return `:root,
[data-theme="dark"] {
${block('dark', '  ')}
}
[data-theme="light"] {
${block('light', '  ')}
}
/* Sans data-theme sur <html>, l'app suit le réglage de l'ordinateur. */
@media (prefers-color-scheme: light) {
  :root:not([data-theme]) {
${block('light', '    ')}
  }
}`
}

export function tokensCss(): string {
  const fonts = tokens.type.fonts
    .map(
      (f) =>
        `@font-face { font-family: "${f.family}"; src: url("./${f.file}") format("woff2"); font-weight: ${f.weight}; font-display: swap; }`,
    )
    .join('\n')
  const fixed: [string, string][] = [
    ...sizes.map((t): [string, string] => [`ih-${t.name}`, t.value]),
    ['ih-font-sans', tokens.type.families.sans],
    ['ih-font-mono', tokens.type.families.mono],
  ]
  return `${GENERATED}\n${fonts}\n${themes((t) => palette(t))}\n:root {\n${lines(fixed)}\n}`
}

export function accentCss(name: string): string {
  const own = accents[name]
  if (!own) throw new Error(`accent inconnu : ${name}`)
  return `${GENERATED}\n/* ${own.usage} À importer après styles.css. */\n${themes((t) => own[t], false)}`
}

/** `bg-block`, `text-muted`, `border-line`, `rounded-control`… dans une app Tailwind 4. */
export function tailwind(): string {
  const colors = tokens.color.tokens.map((t): [string, string] => [
    `color-${t.name}`,
    `var(--ih-${t.name})`,
  ])
  const radius = tokens.radius.tokens.map((t): [string, string] => [t.name, `var(--ih-${t.name})`])
  return `${GENERATED}
@theme inline {
${lines([...colors, ...radius, ['font-sans', 'var(--ih-font-sans)'], ['font-mono', 'var(--ih-font-mono)']])}
}
@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));`
}

/** Les variables de HeroUI, les mêmes sur le web et sur mobile. */
export function herouiColors(theme: Theme, accent?: string): Palette {
  const c = palette(theme, accent)
  const dark = theme === 'dark'
  // Le texte posé sur une couleur d'état ne dépend pas de l'accent de l'app.
  const onStatus = palette(theme)['on-action']!
  return {
    background: c.ground!,
    foreground: c.ink!,
    surface: c.block!,
    'surface-foreground': c.ink!,
    'surface-secondary': c.head!,
    'surface-secondary-foreground': c.ink!,
    'surface-tertiary': c['button-hover']!,
    'surface-tertiary-foreground': c.ink!,
    overlay: dark ? c.head! : c.block!,
    'overlay-foreground': c.ink!,
    backdrop: dark ? 'rgb(0 0 0 / 0.6)' : 'rgb(0 0 0 / 0.4)',
    muted: c.muted!,
    default: c.button!,
    'default-foreground': c.ink!,
    accent: c.action!,
    'accent-foreground': c['on-action']!,
    'field-background': c.well!,
    'field-foreground': c.ink!,
    'field-placeholder': c.muted!,
    'field-border': c.control!,
    success: c.ok!,
    'success-foreground': onStatus,
    warning: c.warn!,
    'warning-foreground': onStatus,
    danger: c.danger!,
    'danger-foreground': c['on-danger']!,
    segment: c.selected!,
    'segment-foreground': c.ink!,
    border: c.line!,
    separator: c.line!,
    focus: c.ink!,
    link: c.ink!,
    'surface-shadow': '0 0 0 0 transparent inset',
    'field-shadow': '0 0 0 0 transparent inset',
    'overlay-shadow': '0 8px 24px 0 rgb(0 0 0 / 0.24)',
  }
}

// --radius: 8px donne 8, 12 et 16px aux tailles lg, xl et 2xl : celles de la charte.
const HERO_SIZES: [string, string][] = [
  ['radius', '8px'],
  ['field-radius', '10px'],
  ['field-border-width', '1px'],
]

export function heroui(accent?: string): string {
  const rule = (theme: Theme) => lines(Object.entries(herouiColors(theme, accent)))
  return `${GENERATED}
/* À importer après @heroui/styles. */
@layer base {
:root {
${lines(HERO_SIZES)}
}
:root, .light, .default, [data-theme="light"], [data-theme="default"] {
${rule('light')}
}
.dark, [data-theme="dark"] {
${rule('dark')}
}
}`
}

export function herouiNative(accent?: string): string {
  const rule = (theme: Theme) => lines(Object.entries(herouiColors(theme, accent)), '      ')
  return `${GENERATED}
/* À importer après heroui-native/styles. */
@theme {
${lines(HERO_SIZES)}
}
@layer theme {
  :root {
    @variant light {
${rule('light')}
    }
    @variant dark {
${rule('dark')}
    }
  }
}`
}
