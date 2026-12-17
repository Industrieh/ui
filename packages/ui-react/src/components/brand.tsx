import * as React from 'react'

import { Logo } from './logo'

interface BrandProps {
  /** Height of the logo in pixels. */
  size: number
  name?: string
  logo?: React.ReactNode
}

/** Internal: what the bars show on the left, the skull or the logo of the app, at the same size. */
export function Brand({ size, name, logo }: BrandProps): React.JSX.Element {
  if (logo === undefined) return <Logo size={size} name={name} />
  const mark = logo ? (
    <span className="ih-mark" style={{ height: size }}>
      {logo}
    </span>
  ) : null
  if (!name) return <>{mark}</>
  return (
    <span className="ih-brand" style={{ gap: size * 0.38, fontSize: size * 0.65 }}>
      {mark}
      {name}
    </span>
  )
}
