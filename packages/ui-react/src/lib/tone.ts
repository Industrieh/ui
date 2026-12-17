import type { IconName } from '../icons'

/** muted: nothing to report, the state is only named. */
export type Tone = 'ok' | 'warn' | 'danger' | 'info' | 'muted'

export const toneIcon: Record<Tone, IconName> = {
  ok: 'check-circle',
  warn: 'warning',
  danger: 'error',
  info: 'info',
  muted: 'circle',
}
