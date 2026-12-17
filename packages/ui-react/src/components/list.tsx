import * as React from 'react'

import { type IconName } from '../icons'
import { cx } from '../lib/cx'
import { toneIcon, type Tone } from '../lib/tone'
import { Icon } from './icon'

export interface ListRowProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, 'title'> {
  tone?: Tone
  icon?: IconName
  title: React.ReactNode
  href?: string
  tags?: React.ReactNode
  detail?: React.ReactNode
  aside?: React.ReactNode
}

/** Une ligne : état, titre, étiquettes, détail, puis date ou valeur à droite. */
export function ListRow({
  tone,
  icon,
  title,
  href,
  tags,
  detail,
  aside,
  className,
  ...rest
}: ListRowProps): React.JSX.Element {
  const mark = icon ?? (tone && toneIcon[tone])
  return (
    <li
      {...rest}
      className={cx('ih-row', !detail && 'ih-row--compact', !mark && 'ih-row--plain', className)}
    >
      {mark && (
        <span className={cx('ih-row__icon', tone && `ih-${tone}`)}>
          <Icon name={mark} />
        </span>
      )}
      <div className="ih-row__main">
        <div className="ih-row__title">
          {href ? <a href={href}>{title}</a> : <span>{title}</span>}
          {tags}
        </div>
        {detail && <div className="ih-row__detail">{detail}</div>}
      </div>
      {aside !== undefined && <span className="ih-row__aside">{aside}</span>}
    </li>
  )
}

/** À placer dans une Box flush. */
export function List({ children }: { children: React.ReactNode }): React.JSX.Element {
  return <ul className="ih-list">{children}</ul>
}
