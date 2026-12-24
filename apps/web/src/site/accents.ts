import tokens from '@industrieh/ui-styles/tokens.json'

// Not exported by the package: the site reads the list from the sources, and the CSS from the
// build of `ui-styles`, to switch the accent on the fly. An app imports one file instead.
import accents from '../../../../packages/ui-styles/accents.json'

const files = import.meta.glob<string>('../../../../packages/ui-styles/dist/accents/*.css', {
  query: '?inline',
  import: 'default',
  eager: true,
})

export interface AccentChoice {
  id: string
  label: string
  /** The main button, in each theme: data from the JSON files, not a style. */
  colors: { dark: string; light: string }
  /** The CSS to add, none for the default. */
  css?: string
}

const action = tokens.color.tokens.find((token) => token.name === 'action')
if (!action) throw new Error('tokens.json has no color for the main button')

/** The accents that an app can import: `violet`, and so on. */
export const ACCENTS: string[] = Object.keys(accents)

/** The accents of the site: bone, the default, then the ones to import. */
export const ACCENT_CHOICES: [AccentChoice, ...AccentChoice[]] = [
  { id: 'bone', label: 'Bone', colors: action.value },
  ...Object.entries(accents).map(([id, { dark, light }]) => ({
    id,
    label: id.charAt(0).toUpperCase() + id.slice(1),
    colors: { dark: dark.action, light: light.action },
    css: files[`../../../../packages/ui-styles/dist/accents/${id}.css`],
  })),
]
