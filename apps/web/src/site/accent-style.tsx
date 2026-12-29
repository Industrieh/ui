import { ACCENT_CHOICES } from './accents'
import { useSettings } from './settings'

/** The accent of the visitor, on a theme that takes one. Not how an app imports its own: the site switches it on the fly. */
export function AccentStyle() {
  const { accent, ownAccent } = useSettings()
  if (ownAccent) return null
  const css = ACCENT_CHOICES.find((c) => c.id === accent)?.css
  return css ? <style>{css}</style> : null
}
