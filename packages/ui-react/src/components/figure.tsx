import * as React from 'react'

import { useFormat } from '../lib/format'
import { hasContent } from '../lib/has-content'

export interface FigureProps {
  /** A number is written in the language of the app. A text is shown as is. */
  value: number | string
  /** What is counted, and over which period. */
  label: React.ReactNode
  /** How it moves: "Up 8% on last week". */
  trend?: React.ReactNode
  /** The color of the trend: `warn` when it needs a look. */
  trendTone?: 'ok' | 'warn' | 'muted'
}

/** The number the screen is there to give. */
export function Figure({ value, label, trend, trendTone = 'ok' }: FigureProps): React.JSX.Element {
  const { number } = useFormat()
  const written = typeof value === 'number' ? number(value) : value
  return (
    <div className="ih-figure">
      <div
        className="ih-figure__n"
        // `?.`: the data of an app can be late, whatever its type says.
        style={{ '--ih-letters': written?.length } as React.CSSProperties}
      >
        {written}
      </div>
      <p>{label}</p>
      {hasContent(trend) && <p className={`ih-${trendTone}`}>{trend}</p>}
    </div>
  )
}
