import * as React from 'react'

import { hasContent } from '../lib/has-content'
import { Logo } from './logo'
import { NamedMark } from './named-mark'

interface BrandProps {
  /** Height of the logo in pixels. */
  size: number
  name?: string
  /** The logo of the app. `null`: none. Missing: the skull. */
  logo?: React.ReactNode
}

/** Internal: what the bars show on the left, the skull or the logo of the app, at the same size. */
export function Brand({ size, name, logo }: BrandProps): React.JSX.Element {
  if (logo === undefined) return <Logo size={size} name={name} />
  return (
    <NamedMark size={size} name={name}>
      {hasContent(logo) && (
        <span className="ih-mark" style={{ height: size }}>
          {logo}
        </span>
      )}
    </NamedMark>
  )
}
