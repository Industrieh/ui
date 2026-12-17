import * as React from 'react'

import { cx } from '../lib/cx'
import { Icon } from './icon'

const W = 816,
  H = 365,
  CY = 912,
  R1 = 740,
  R2 = 868
const sky = (deg: number) => {
  const a = (deg * Math.PI) / 180
  return [W / 2 + R2 * Math.sin(a), CY - R2 * Math.cos(a)]
}
const NO_POINTS: string[] = []

export interface LaunchProps {
  title: React.ReactNode
  /** Le nom de l'app, en très grand. Réservé à l'écran d'ouverture. */
  hero?: boolean
  text?: React.ReactNode
  /** Les boutons. */
  children?: React.ReactNode
  /** Deux à sept noms posés sur l'orbite : les projets récents. */
  points?: string[]
  selected?: number
  onSelect?: (i: number) => void
  /** La lune traverse l'orbite pendant l'attente. */
  busy?: boolean
  tone?: 'danger'
  /** Un fichier est tenu au-dessus de la fenêtre. */
  drop?: boolean
}

/** L'écran d'ouverture d'une app, et ses états : prêt, dépôt d'un fichier, démarrage, échec. */
export function Launch({
  title,
  hero,
  text,
  children,
  points = NO_POINTS,
  selected = 0,
  onSelect,
  busy,
  tone,
  drop,
}: LaunchProps): React.JSX.Element {
  const n = points.length,
    deg = points.map((_, i) => (n > 1 ? (i / (n - 1)) * 40 - 20 : 0)),
    s = Math.min(selected, n - 1),
    moon = busy || drop || n > 0,
    spot = n > 0 && !busy ? sky(deg[s]) : null
  return (
    <section
      data-theme="dark"
      className={cx('ih-box ih-launch', drop && 'ih-launch--drop')}
      aria-busy={busy || undefined}
      role={tone ? 'alert' : undefined}
    >
      <div className="ih-launch__text">
        <h1 className={hero ? 'ih-launch__hero' : undefined}>
          {tone && (
            <span className="ih-danger">
              <Icon name="error" size={22} />
            </span>
          )}
          {title}
        </h1>
        {text && <p>{text}</p>}
        {children && <div className="ih-launch__actions">{children}</div>}
      </div>
      <div className="ih-launch__view" aria-hidden>
        <div className="ih-launch__sky">
          <svg viewBox={`0 0 ${W} ${H}`}>
            <circle className="ih-launch__land" cx={W / 2} cy={CY} r={R1} />
            <circle className="ih-launch__orbit" cx={W / 2} cy={CY} r={R2} />
            {deg.map((d, i) => {
              const [x, y] = sky(d)
              return (
                <circle
                  key={i}
                  className="ih-launch__point"
                  cx={x.toFixed(1)}
                  cy={y.toFixed(1)}
                  r={5}
                  onPointerEnter={() => onSelect?.(i)}
                />
              )
            })}
            {moon && (
              <g
                className={cx(
                  'ih-launch__moon',
                  busy ? 'ih-launch__moon--busy' : n > 0 && 'ih-launch__moon--point',
                )}
                style={{
                  transformOrigin: `${W / 2}px ${CY}px`,
                  transform: busy ? undefined : `rotate(${n > 0 ? deg[s] : 0}deg)`,
                }}
              >
                <circle cx={W / 2} cy={CY - R2} r={9} />
              </g>
            )}
          </svg>
          {spot && (
            <span
              style={{
                left: `${((spot[0] / W) * 100).toFixed(2)}%`,
                top: `${((spot[1] / H) * 100).toFixed(2)}%`,
              }}
            >
              {points[s]}
            </span>
          )}
        </div>
      </div>
    </section>
  )
}
