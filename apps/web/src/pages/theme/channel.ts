/** What the editor and its preview say to each other: the preview is a page of its own. */
import type { Theme } from '../../theme/values'

export interface Wear {
  type: 'ih-theme'
  css: string
  mode: Theme
  locale: string
}

/** The preview is there, and wears nothing yet. */
export const READY = 'ih-theme-ready'

export const isWear = (data: unknown): data is Wear =>
  typeof data === 'object' && data !== null && 'type' in data && data.type === 'ih-theme'
