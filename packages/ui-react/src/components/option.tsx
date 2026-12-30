import * as React from 'react'
import {
  Header,
  ListBox,
  ListBoxItem,
  type ListBoxProps,
  ListBoxSection,
} from 'react-aria-components'

import type { IconName } from '../icons'
import { cx } from '../lib/cx'
import { groupsOf } from '../lib/search'
import type { Tone } from '../lib/tone'
import { Icon } from './icon'

/** A choice of a Select or of a Combobox. */
export interface Option {
  /** Given to `onChange`. */
  value: string
  /** The text of the choice. */
  label: string
  /** The shape tells the kind, `tone` tells the state. */
  icon?: IconName
  /** The color of the icon. */
  tone?: Tone
  /**
   * The title it goes under, in the list. The groups are in the order of their first choice, and the
   * choices of a group do not have to follow each other.
   */
  group?: string
  /** Shown in gray, cannot be chosen. */
  disabled?: boolean
}

/** Internal: a text alone is both the value and the label. */
export function toOption(option: string | Option): Option {
  return typeof option === 'string' ? { value: option, label: option } : option
}

interface OptionListProps {
  options: Option[]
  /** What it shows when nothing is in the list. */
  renderEmptyState?: ListBoxProps<Option>['renderEmptyState']
}

/** Internal: the list that Select and Combobox open. */
export function OptionList({ options, renderEmptyState }: OptionListProps): React.JSX.Element {
  return (
    <ListBox className="ih-options" renderEmptyState={renderEmptyState}>
      {groupsOf(options, ({ group }) => group).map(({ title, items }) =>
        title ? (
          <ListBoxSection key={title} id={`group ${title}`} className="ih-options__group">
            <Header className="ih-options__title">{title}</Header>
            {items.map(toRow)}
          </ListBoxSection>
        ) : (
          items.map(toRow)
        ),
      )}
    </ListBox>
  )
}

const toRow = ({ value, label, icon, tone, disabled }: Option) => (
  <ListBoxItem key={value} id={value} textValue={label} isDisabled={disabled} className="ih-option">
    {icon && (
      <span className={cx('ih-option__icon', tone && `ih-${tone}`)}>
        <Icon name={icon} />
      </span>
    )}
    <span className="ih-option__text">{label}</span>
    <span className="ih-option__check">
      <Icon name="check" size={14} />
    </span>
  </ListBoxItem>
)
