import { readTheme, type Values } from './values'

/** The themes that an app can import, next to the default one. */
import bladeRunner from '../../../../packages/ui-styles/themes/blade-runner-2042.css?raw'
import glass from '../../../../packages/ui-styles/themes/glass.css?raw'

export interface ShippedTheme {
  label: string
  values: Values
}

/** The default theme changes nothing. */
export const SHIPPED: ShippedTheme[] = [
  { label: 'Default', values: {} },
  { label: 'Glass', values: readTheme(glass).values },
  { label: 'Blade Runner 2042', values: readTheme(bladeRunner).values },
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
