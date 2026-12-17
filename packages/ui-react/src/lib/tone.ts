import type { IconName } from '../icons'

/** muted : rien à signaler, l'état est seulement nommé. */
export type Tone = 'ok' | 'warn' | 'danger' | 'info' | 'muted'

export const toneIcon: Record<Tone, IconName> = {
  ok: 'check-circle',
  warn: 'warning',
  danger: 'error',
  info: 'info',
  muted: 'circle',
}
