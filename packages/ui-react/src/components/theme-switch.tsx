import type * as React from 'react'

import { useLabels } from '../lib/labels'
import { useTheme } from '../lib/theme'
import { Segmented } from './segmented'

export interface ThemeSwitchProps {
  /** Its name, for screen readers. By default "Dark or light", in the language of the app. */
  label?: string
  /** The current one, when the app keeps it and puts it on the page by itself. */
  value?: 'dark' | 'light'
  /** The theme that was chosen. */
  onChange?: (theme: 'dark' | 'light') => void
}

/** Dark or light, for the whole page, kept for the next visit. */
export function ThemeSwitch({ label, value, onChange }: ThemeSwitchProps): React.JSX.Element {
  const labels = useLabels()
  const [theme, setTheme] = useTheme(value === undefined)
  return (
    <Segmented
      label={label ?? labels.darkOrLight}
      // On a server nobody knows it: better none than the wrong one.
      value={value ?? theme ?? ''}
      onChange={(next) => {
        const chosen = next === 'light' ? 'light' : 'dark'
        if (value === undefined) setTheme(chosen)
        onChange?.(chosen)
      }}
      options={[
        { value: 'dark', label: labels.dark },
        { value: 'light', label: labels.light },
      ]}
    />
  )
}
