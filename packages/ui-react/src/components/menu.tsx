import * as React from 'react'
import {
  Header,
  Menu as AriaMenu,
  MenuItem as AriaItem,
  MenuSection,
  MenuTrigger,
  Pressable,
  Separator,
} from 'react-aria-components'

import type { IconName } from '../icons'
import { cx } from '../lib/cx'
import { hasContent } from '../lib/has-content'
import { Button, type ButtonProps } from './button'
import { Icon } from './icon'
import { Kbd } from './kbd'
import { Popover } from './popover'

/** An action of the menu. */
export interface MenuItem {
  /** Starts with a verb. Unique in the menu. */
  label: string
  /** Before the text. */
  icon?: IconName
  /** Something that deletes or breaks. */
  danger?: boolean
  /** Shown in gray, cannot be chosen. */
  disabled?: boolean
  /** The key that does the same thing, shown on the right. */
  shortcut?: string
  /** A link instead of an action. */
  href?: string
  /**
   * On or off, for something that stays: a check mark shows it, and the menu stays open after a press.
   * The app holds it, and changes it in `onSelect`.
   */
  checked?: boolean
  /** The item was chosen. */
  onSelect?: () => void
}

/** A choice among a few, under its title: the language. */
export interface MenuChoice {
  /** What is chosen. Unique in the menu. */
  label: string
  /** Two to five choices. */
  options: {
    /** Given to `onChange`. */
    value: string
    /** The text of the choice. */
    label: string
    /** Before the text. */
    icon?: IconName
  }[]
  /** The current value: a check mark shows it. The app holds it. */
  value: string
  /** The value of the new choice. */
  onChange: (value: string) => void
}

export interface MenuProps {
  /** What the actions are about. Names the button when it has no text. */
  label: string
  /** The actions, a choice among a few, and `'separator'` for a line between two groups. */
  items: (MenuItem | MenuChoice | 'separator')[]
  /** The icon of the button. */
  icon?: IconName
  /** Button text. Without it, only the icon shows. */
  children?: React.ReactNode
  /** Open when it appears. */
  defaultOpen?: boolean
  /** The side of the button the list aligns with. */
  align?: 'start' | 'end'
  /** The look of the button, as in `Button`. */
  variant?: ButtonProps['variant']
  /** The size of the button, as in `Button`. */
  size?: ButtonProps['size']
}

/** The secondary actions of an item, behind a button. */
export function Menu({
  label,
  items,
  icon = 'more',
  children,
  defaultOpen,
  align = 'end',
  variant,
  size,
}: MenuProps): React.JSX.Element {
  return (
    <MenuTrigger defaultOpen={defaultOpen}>
      <Pressable>
        <Button
          variant={variant}
          size={size}
          icon={icon}
          label={hasContent(children) ? undefined : label}
        >
          {children}
        </Button>
      </Pressable>
      <Popover placement={`bottom ${align}`}>
        <AriaMenu aria-label={label} className="ih-options">
          {items.map((item, i) => {
            if (item === 'separator')
              return <Separator key={`separator-${i}`} className="ih-options__line" />
            if ('options' in item) return <Choice key={item.label} {...item} />
            if (typeof item.checked === 'boolean')
              return <OnOff key={item.label} menu={label} item={item} />
            return <Item key={item.label} item={item} />
          })}
        </AriaMenu>
      </Popover>
    </MenuTrigger>
  )
}

function Item({ item, id }: { item: MenuItem; id?: string }) {
  return (
    <AriaItem
      id={id}
      textValue={item.label}
      isDisabled={item.disabled}
      href={item.href}
      onAction={item.onSelect}
      className={cx('ih-option', item.danger && 'ih-danger')}
    >
      {item.icon && <Icon name={item.icon} />}
      <span className="ih-option__text">{item.label}</span>
      {item.shortcut && <Kbd>{item.shortcut}</Kbd>}
      {typeof item.checked === 'boolean' && <Mark />}
    </AriaItem>
  )
}

/** Alone in a section: the rest of the menu are actions, which are neither on nor off. */
function OnOff({ menu, item }: { menu: string; item: MenuItem }) {
  return (
    <MenuSection
      aria-label={menu}
      selectionMode="multiple"
      selectedKeys={item.checked ? [item.label] : []}
    >
      <Item id={item.label} item={item} />
    </MenuSection>
  )
}

function Choice({ label, options, value, onChange }: MenuChoice) {
  // Two choices of the menu can have a value in common.
  const idOf = (one: string) => `${label} ${one}`
  return (
    <MenuSection
      selectionMode="single"
      selectedKeys={[idOf(value)]}
      disallowEmptySelection
      className="ih-options__group"
    >
      <Header className="ih-options__title">{label}</Header>
      {options.map((option) => (
        <AriaItem
          key={option.value}
          id={idOf(option.value)}
          textValue={option.label}
          onAction={() => {
            if (option.value !== value) onChange(option.value)
          }}
          className="ih-option"
        >
          {option.icon && <Icon name={option.icon} />}
          <span className="ih-option__text">{option.label}</span>
          <Mark />
        </AriaItem>
      ))}
    </MenuSection>
  )
}

/** It keeps its place when the item is off: the texts stay aligned. */
const Mark = () => (
  <span className="ih-option__check">
    <Icon name="check" size={14} />
  </span>
)
