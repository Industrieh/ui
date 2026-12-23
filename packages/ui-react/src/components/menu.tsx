import * as React from 'react'
import {
  Keyboard,
  Menu as AriaMenu,
  MenuItem as AriaItem,
  MenuTrigger,
  Separator,
  Text,
} from 'react-aria-components'

import type { IconName } from '../icons'
import { cx } from '../lib/cx'
import { Button, type ButtonProps } from './button'
import { Icon } from './icon'
import { Popover } from './popover'
import { Pressable } from './pressable'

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
  /** The item was chosen. */
  onSelect?: () => void
}

export interface MenuProps {
  /** What the actions are about. Names the button when it has no text. */
  label: string
  /** The actions, and `'separator'` for a line between two groups. */
  items: (MenuItem | 'separator')[]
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
        <Button variant={variant} size={size} icon={icon} label={children ? undefined : label}>
          {children}
        </Button>
      </Pressable>
      <Popover placement={`bottom ${align}`}>
        <AriaMenu aria-label={label} className="ih-options">
          {items.map((item, i) =>
            item === 'separator' ? (
              <Separator key={`separator-${i}`} className="ih-options__line" />
            ) : (
              <AriaItem
                key={item.label}
                textValue={item.label}
                isDisabled={item.disabled}
                href={item.href}
                onAction={item.onSelect}
                className={cx('ih-option', item.danger && 'ih-danger')}
              >
                {item.icon && <Icon name={item.icon} />}
                {/* The slots keep the key out of the name: "Open", described by "o". */}
                <Text slot="label" className="ih-option__text">
                  {item.label}
                </Text>
                {item.shortcut && <Keyboard className="ih-kbd">{item.shortcut}</Keyboard>}
              </AriaItem>
            ),
          )}
        </AriaMenu>
      </Popover>
    </MenuTrigger>
  )
}
