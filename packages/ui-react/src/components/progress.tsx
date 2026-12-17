import * as React from 'react'

export interface ProgressProps {
  /** Dit le total en mots : « 8 points sur 25 ». */
  label: string
  total: number
  /** Dans l'ordre d'affichage. muted : commencé, sans plus. */
  parts: {
    value: number
    tone: 'ok' | 'warn' | 'danger' | 'muted'
  }[]
}

/** Une avancée en une barre, avec le détail des états. Toujours à côté du chiffre. */
export function Progress({ label, total, parts }: ProgressProps): React.JSX.Element {
  return (
    <div className="ih-progress" role="img" aria-label={label}>
      {parts
        .filter((p) => p.value > 0)
        .map((p, i) => (
          <span
            key={i}
            className={`ih-progress--${p.tone}`}
            style={{ width: `${Math.min(100, (p.value / Math.max(total, 1)) * 100)}%` }}
          />
        ))}
    </div>
  )
}
