import tokens from '@industrieh/ui-styles/tokens.json'

// Not exported by the package: the site reads the list from the sources, and the CSS from the
// build of `ui-styles`, to switch the accent on the fly. An app imports one file instead.
import accents from '../../../../packages/ui-styles/accents.json'
import { ACCENTED } from '../theme/accented'
import { SHIPPED } from '../theme/shipped'
import { readSides } from '../theme/values'

const files = import.meta.glob<string>('../../../../packages/ui-styles/dist/accents/*.css', {
  query: '?inline',
  import: 'default',
  eager: true,
})

export interface AccentChoice {
  id: string
  label: string
  /** The main button, in each theme: data from the tokens and the themes, not a style. */
  colors: { dark: string; light: string }
  /** The CSS to add, none for the color of the theme itself. */
  css?: string
}

const action = tokens.color.tokens.find((token) => token.name === 'action')
if (!action) throw new Error('tokens.json has no color for the main button')

/** The accents that an app can import: `violet`, and so on. */
export const ACCENTS: string[] = Object.keys(accents)

/** The accents of the site: the color of the theme itself, bone by default, then the ones to import. */
export const ACCENT_CHOICES: [AccentChoice, ...AccentChoice[]] = [
  { id: 'bone', label: 'Bone', colors: action.value },
  ...Object.entries(accents).map(([id, { dark, light }]) => ({
    id,
    label: id.charAt(0).toUpperCase() + id.slice(1),
    colors: { dark: dark.action, light: light.action },
    css: files[`../../../../packages/ui-styles/dist/accents/${id}.css`],
  })),
]

/** The same choices, in a theme: the first one is its own color, with its name. */
export function accentsOf(look: string): AccentChoice[] {
  const [first, ...others] = ACCENT_CHOICES
  const label = ACCENTED[look]
  const own = SHIPPED.find(({ id }) => id === look)?.values['--color-action']
  if (label === undefined || own === undefined) return ACCENT_CHOICES
  const { dark, light } = readSides(own)
  return [{ ...first, label, colors: { dark, light } }, ...others]
}
