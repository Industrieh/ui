import * as React from 'react'

import type { IconName } from '../icons'
import { cx } from '../lib/cx'
import { useFormat } from '../lib/format'
import { lookOf, type Tone, useToneLabel } from '../lib/tone'
import { Icon } from './icon'
import { Link } from './link'

export interface StatsProps {
  /** What the numbers are about, for screen readers. */
  label: string
  /** Two to eight numbers. */
  items: {
    /** What is counted. */
    label: string
    /** A number is written in the language of the app. A short text is shown as is. */
    value: React.ReactNode
    /** Colors the label and its icon. In a `plain` one, colors the value. */
    tone?: Tone
    /** Replaces the icon of the tone. In a `plain` one, there is no icon but this one. */
    icon?: IconName
    /** Makes the whole number a link, to the list behind it. */
    href?: string
  }[]
  /**
   * `plain`: each number next to its name, on one line, without a frame. In a box or a row that
   * already has one.
   */
  variant?: 'framed' | 'plain'
}

/** Two to eight numbers of the same kind, side by side in a single box. */
export function Stats({ label, items, variant = 'framed' }: StatsProps): React.JSX.Element {
  const plain = variant === 'plain'
  const Content = plain ? Plain : Framed
  return (
    <ul
      role="list"
      className={plain ? 'ih-stats ih-stats--plain' : 'ih-box ih-stats'}
      aria-label={label}
    >
      {items.map((item, i) => (
        <li key={i}>
          {item.href ? (
            <Link href={item.href}>
              <Content {...item} />
            </Link>
          ) : (
            <div>
              <Content {...item} />
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}

type Item = StatsProps['items'][number]

/** The name and its icon, then the number below. */
function Framed({ label, value, ...look }: Item) {
  const { number } = useFormat()
  const { tone, icon } = lookOf(look)
  return (
    <>
      <span className={cx('ih-stats__name', `ih-${tone}`)}>
        <Icon name={icon} size={14} />
        <span>{label}</span>
      </span>
      <b>{typeof value === 'number' ? number(value) : value}</b>
    </>
  )
}

/** Both on one line. Without the icon, screen readers get the word of the tone. */
function Plain({ label, value, tone, icon }: Item) {
  const { number } = useFormat()
  const toneLabel = useToneLabel()
  const said = toneLabel(tone)
  return (
    <>
      {icon && <Icon name={icon} size={14} />}
      <span className="ih-stats__label">{label}</span>
      <b className={cx(tone && `ih-${tone}`)}>
        {typeof value === 'number' ? number(value) : value}
        {said && <span className="ih-hidden">, {said}</span>}
      </b>
    </>
  )
}
