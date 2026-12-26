import * as React from 'react'

import { useAnnounceContent } from '../lib/announce'
import { cx } from '../lib/cx'
import { useReturnFocus } from '../lib/focus'
import { onCircle, short } from '../lib/geometry'
import { hasContent } from '../lib/has-content'
import { clamp } from '../lib/number'
import { Icon } from './icon'

export interface LaunchProps {
  /** The name of the app, or what is happening. */
  title: React.ReactNode
  /** The name of the app, very large. Only for the launch screen. */
  hero?: boolean
  /** One sentence below the title. */
  text?: React.ReactNode
  /** The buttons. */
  children?: React.ReactNode
  /** Two to seven names laid on the orbit: the recent projects. */
  points?: string[]
  /** The index of the name the moon is on. */
  selected?: number
  /** The pointer moved over a name. */
  onSelect?: (index: number) => void
  /** The moon travels along the orbit while waiting, and screen readers read what is happening. */
  busy?: boolean
  /** It failed: adds the error icon, and screen readers read it right away. */
  tone?: 'danger'
  /** A file is being held over the window. */
  drop?: boolean
}

const NO_POINTS: string[] = []

/** The launch screen of an app, and its states: ready, dropping a file, starting, failed. */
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
  const heading = React.useRef<HTMLHeadingElement>(null)
  const detail = React.useRef<HTMLParagraphElement>(null)
  // The screen stays the same and its words change: starting, then failed.
  useAnnounceContent([heading, detail], { urgent: !!tone, quiet: !busy && !tone })

  return (
    <section data-theme="dark" className={cx('ih-box ih-launch', drop && 'ih-launch--drop')}>
      <div className="ih-launch__text">
        <h1 ref={heading} className={hero ? 'ih-launch__hero' : undefined}>
          {tone && (
            <span className="ih-danger">
              <Icon name="error" size={22} />
            </span>
          )}
          <span className="ih-launch__title">{title}</span>
        </h1>
        {hasContent(text) && <p ref={detail}>{text}</p>}
        {hasContent(children) && <Actions>{children}</Actions>}
      </div>
      <Sky points={points} selected={selected} onSelect={onSelect} busy={busy} drop={drop} />
    </section>
  )
}

/** The buttons. Once one is pressed, they leave while the app starts. */
function Actions({ children }: React.PropsWithChildren) {
  return (
    <div className="ih-launch__actions" {...useReturnFocus()}>
      {children}
    </div>
  )
}

/** The drawing, in its own units: the land and the orbit are the tops of two very large circles. */
const WIDTH = 816
const HEIGHT = 365
const CENTER = { x: WIDTH / 2, y: 912 }
const LAND = 740
const ORBIT = 868
/** From the middle to the last name, in degrees. */
const SPREAD = 20

type SkyProps = Pick<LaunchProps, 'onSelect' | 'busy' | 'drop'> & {
  points: string[]
  selected: number
}

/** Below the words: the land, the orbit, and the moon on the name that is selected. */
function Sky({ points, selected, onSelect, busy, drop }: SkyProps) {
  /** Where a name stands on the orbit, in degrees from the top. One alone is in the middle. */
  const angleAt = (i: number) =>
    points.length > 1 ? (i / (points.length - 1)) * 2 * SPREAD - SPREAD : 0
  const current = clamp(selected, 0, points.length - 1)
  const angle = angleAt(current)
  /** The moon stops at a name, unless it travels. */
  const stopped = points.length > 0 && !busy
  const name = onCircle(CENTER, ORBIT, angle)
  /** Above the moon. */
  const nameStyle = {
    '--ih-x': `${short((name.x / WIDTH) * 100)}cqi`,
    top: `calc(${short((name.y / HEIGHT) * 100)}% - 14px)`,
  } as React.CSSProperties

  return (
    <div className="ih-launch__view" aria-hidden>
      <div className="ih-launch__sky">
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
          <circle className="ih-launch__land" cx={CENTER.x} cy={CENTER.y} r={LAND} />
          <circle className="ih-launch__orbit" cx={CENTER.x} cy={CENTER.y} r={ORBIT} />
          {points.map((_, i) => {
            const { x, y } = onCircle(CENTER, ORBIT, angleAt(i))
            return (
              <circle
                key={i}
                className="ih-launch__point"
                cx={short(x)}
                cy={short(y)}
                r={5}
                onPointerEnter={() => onSelect?.(i)}
              />
            )
          })}
          {(busy || drop || stopped) && (
            // Drawn at the top of the orbit, then turned around its center: it follows the curve.
            <g
              className={cx(
                'ih-launch__moon',
                busy && 'ih-launch__moon--busy',
                stopped && 'ih-launch__moon--point',
              )}
              style={{
                transformOrigin: `${CENTER.x}px ${CENTER.y}px`,
                transform: busy ? undefined : `rotate(${angle}deg)`,
              }}
            >
              <circle cx={CENTER.x} cy={CENTER.y - ORBIT} r={9} />
            </g>
          )}
        </svg>
        {stopped && (
          <span className="ih-caption" style={nameStyle}>
            {points[current]}
          </span>
        )}
      </div>
    </div>
  )
}
