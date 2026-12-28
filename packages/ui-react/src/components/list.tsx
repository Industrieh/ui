import * as React from 'react'

import type { IconName } from '../icons'
import { cx } from '../lib/cx'
import { hasContent } from '../lib/has-content'
import { toneIcon, type Tone, useToneLabel } from '../lib/tone'
import { Icon } from './icon'
import { LinkOrButton } from './link-or-button'

export interface ListRowProps extends Omit<React.ComponentProps<'li'>, 'title' | 'onSelect'> {
  /** The state of the item: colors its icon. */
  tone?: Tone
  /** Replaces the icon of the tone. */
  icon?: IconName
  /**
   * What the icon says, for screen readers: a state, "Online", or a kind, "Release". With a `tone`,
   * a general word by default: "To check". Empty when the row already says it.
   */
  iconLabel?: string
  /** The name of the item, or a link of your own around it, in place of `href`. */
  title: React.ReactNode
  /** Makes the title a link: the whole row can then be pressed. */
  href?: string
  /**
   * The row was pressed, to open its details or to pick it. Without `href`, it makes the title a
   * button, and the whole row can be pressed too.
   */
  onSelect?: () => void
  /** The row whose details are shown, or the one that was picked. The app holds it. */
  selected?: boolean
  /** After the title: one or two `Tag`. */
  tags?: React.ReactNode
  /** A second line, in gray. */
  detail?: React.ReactNode
  /** On the right: a date, a value, a button or a Stepper, which can still be pressed on its own. */
  aside?: React.ReactNode
}

/** A row: state, title, tags, detail, then a date or a value on the right. */
export function ListRow({
  tone,
  icon,
  iconLabel,
  title,
  href,
  onSelect,
  selected,
  tags,
  detail,
  aside,
  className,
  ...rest
}: ListRowProps): React.JSX.Element {
  const toneLabel = useToneLabel()
  const mark = icon ?? (tone && toneIcon[tone])
  const current = selected ? 'true' : undefined
  return (
    <li
      // Unless its title can be pressed: a screen reader says it there, with the focus.
      aria-current={href || onSelect ? undefined : current}
      {...rest}
      className={cx(
        'ih-row',
        !hasContent(detail) && 'ih-row--compact',
        !mark && 'ih-row--plain',
        selected && 'ih-row--on',
        className,
      )}
    >
      {mark && (
        <span className={cx('ih-row__icon', tone && `ih-${tone}`)}>
          <Icon name={mark} label={iconLabel ?? toneLabel(tone)} />
        </span>
      )}
      <div>
        <div className="ih-row__title">
          <span className="ih-row__name">
            <Name href={href} onSelect={onSelect} current={current}>
              {title}
            </Name>
          </span>
          {tags}
        </div>
        {hasContent(detail) && <div className="ih-row__detail">{detail}</div>}
      </div>
      {hasContent(aside) && <span className="ih-row__aside">{aside}</span>}
    </li>
  )
}

interface NameProps extends Pick<ListRowProps, 'href' | 'onSelect' | 'children'> {
  current: 'true' | undefined
}

/** The title of a row: what is pressed, when something is. Its style covers the whole row with it. */
function Name({ href, onSelect, current, children }: NameProps) {
  if (!href && !onSelect) return children
  return (
    <LinkOrButton
      href={href || undefined}
      className={href ? undefined : 'ih-row__button'}
      current={current}
      onSelect={() => onSelect?.()}
    >
      {children}
    </LinkOrButton>
  )
}

export interface ListProps {
  /** The rows, each one a `ListRow`. */
  children: React.ReactNode
}

/** Rows of the same kind. Goes in a flush Box. */
export function List({ children }: ListProps): React.JSX.Element {
  // Safari forgets that a list without bullets is a list: the role says it again.
  return (
    <ul role="list" className="ih-list">
      {children}
    </ul>
  )
}
