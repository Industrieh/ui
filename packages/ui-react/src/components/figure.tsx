import * as React from 'react'

import { useFormat } from '../lib/format'

export interface FigureProps {
  value: number | string
  label: React.ReactNode
  trend?: React.ReactNode
  trendTone?: 'ok' | 'warn' | 'muted'
}

/** The number the screen is there to give. */
export function Figure({ value, label, trend, trendTone = 'ok' }: FigureProps): React.JSX.Element {
  const { number } = useFormat()
  return (
    <div className="ih-figure">
      <div className="ih-figure__n">{typeof value === 'number' ? number(value) : value}</div>
      <p>{label}</p>
      {trend && <p className={`ih-${trendTone}`}>{trend}</p>}
    </div>
  )
}
