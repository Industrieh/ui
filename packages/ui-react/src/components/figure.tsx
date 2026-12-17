import * as React from 'react'

import { nf } from '../lib/geometry'

export interface FigureProps {
  value: number | string
  label: React.ReactNode
  trend?: React.ReactNode
  trendTone?: 'ok' | 'warn' | 'muted'
}

/** Le chiffre que l'écran est venu donner. */
export function Figure({ value, label, trend, trendTone = 'ok' }: FigureProps): React.JSX.Element {
  return (
    <div className="ih-figure">
      <div className="ih-figure__n">
        {typeof value === 'number' ? nf(value).replace(/ /g, ' ') : value}
      </div>
      <p>{label}</p>
      {trend && <p className={`ih-${trendTone}`}>{trend}</p>}
    </div>
  )
}
