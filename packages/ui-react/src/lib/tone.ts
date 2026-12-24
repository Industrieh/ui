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

/**
 * The color and the icon of an item of the app: muted without a tone, and the icon of its tone without
 * one of its own. In the data of an app, `null` often stands for nothing: a default value would keep it.
 */
export function lookOf(item: { tone?: Tone; icon?: IconName }): { tone: Tone; icon: IconName } {
  const tone = item.tone ?? 'muted'
  return { tone, icon: item.icon ?? toneIcon[tone] }
}

/** What the color and the icon of a tone say to the eye, in words. Nothing for the neutral ones. */
export function useToneLabel(): (tone: Tone | undefined) => string | undefined {
  const labels = useLabels()
  const words: Partial<Record<Tone, string>> = {
    ok: labels.ok,
    warn: labels.toCheck,
    danger: labels.failed,
  }
  return (tone) => tone && words[tone]
}
