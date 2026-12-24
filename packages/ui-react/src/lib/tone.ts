import type { IconName } from '../icons'
import { useLabels } from './labels'

/** muted: nothing to report, the state is only named. */
export type Tone = 'ok' | 'warn' | 'danger' | 'info' | 'muted'

export const toneIcon: Record<Tone, IconName> = {
  ok: 'check-circle',
  warn: 'warning',
  danger: 'error',
  info: 'info',
  muted: 'circle',
}

/** What the color and the icon of a tone say to the eye, in words. Nothing for the neutral ones. */
export function useToneLabel(): (tone: Tone | undefined) => string | undefined {
  const labels = useLabels()
  return (tone) =>
    tone === 'ok'
      ? labels.ok
      : tone === 'warn'
        ? labels.toCheck
        : tone === 'danger'
          ? labels.failed
          : undefined
}
