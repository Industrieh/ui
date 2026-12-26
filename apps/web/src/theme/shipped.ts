import { readTheme, type Values } from './values'

/** The themes that an app can import: the files of the package, so that none is forgotten. */
const files = import.meta.glob<string>('../../../../packages/ui-styles/themes/*.css', {
  query: '?raw',
  import: 'default',
  eager: true,
})

export interface ShippedTheme {
  /** The name of its file: `blade-runner`. */
  id: string
  label: string
  values: Values
}

/** `Blade Runner` for `blade-runner`. */
const labelOf = (id: string) =>
  id
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')

/** The default theme, which changes nothing, then the ones to import. */
export const SHIPPED: [ShippedTheme, ...ShippedTheme[]] = [
  { id: 'default', label: 'Default', values: {} },
  ...Object.entries(files).map(([path, css]) => {
    const id = path.replace(/^.*\/|\.css$/g, '')
    return { id, label: labelOf(id), values: readTheme(css).values }
  }),
]

/** The one that these values are, when nothing in it was changed. */
export const shippedAs = (values: Values): ShippedTheme | undefined =>
  SHIPPED.find((one) => {
    const names = Object.keys(one.values)
    return (
      names.length === Object.keys(values).length &&
      names.every((name) => one.values[name] === values[name])
    )
  })
