import * as React from 'react'

import { useAnnounce } from '../lib/announce'
import { Icon } from './icon'

/**
 * Internal: what a field says below itself, its error or else its hint. An error that appears is read
 * right away, with the name of the field. An empty one is none: forms often write "no error" this way.
 */
export function useFieldNote(
  label: string,
  { hint, error }: { hint: string | undefined; error: string | undefined },
): React.ReactNode {
  useAnnounce(error ? `${label}: ${error}` : undefined)
  if (!error) return hint
  return (
    <>
      <Icon name="error" />
      {error}
    </>
  )
}
