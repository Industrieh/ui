import tokens from '@industrieh/ui-styles/tokens.json'

// Not exported by the package: the site reads the list from the sources, and the CSS from the
// build of `ui-styles`, to switch the accent on the fly. An app imports one file instead.
import accents from '../../../../packages/ui-styles/accents.json'

const css = import.meta.glob<string>('../../../../packages/ui-styles/dist/accents/*.css', {
  query: '?inline',
  import: 'default',
  eager: true,
})

export interface AccentChoice {
  id: string
  label: string
  /** What an app does to get it. */
  hint: string
  /** The main button, in each theme: data from the JSON files, not a style. */
  colors: { dark: string; light: string }
  /** The CSS to add, none for the default. */
  css?: string
}

const action = tokens.color.tokens.find((t) => t.name === 'action')!.value

export const ACCENT_CHOICES: AccentChoice[] = [
  { id: 'bone', label: 'Bone', hint: 'built in', colors: action },
  ...Object.entries(accents).map(([id, accent]) => ({
    id,
    label: id.charAt(0).toUpperCase() + id.slice(1),
    hint: `accents/${id}.css`,
    colors: { dark: accent.dark.action, light: accent.light.action },
    css: css[`../../../../packages/ui-styles/dist/accents/${id}.css`],
  })),
]

export const ACCENT_IDS: string[] = ACCENT_CHOICES.map((c) => c.id)
