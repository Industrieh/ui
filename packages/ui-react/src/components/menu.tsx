import * as React from 'react'
import {
  Menu as AriaMenu,
  MenuItem as AriaItem,
  MenuTrigger,
  Separator,
} from 'react-aria-components'

import type { IconName } from '../icons'
import { cx } from '../lib/cx'
import { Button, type ButtonProps } from './button'
import { Icon } from './icon'
import { Kbd } from './kbd'
import { Popover } from './popover'
import { Pressable } from './pressable'

export interface MenuItem {
  label: string
  icon?: IconName
  /** Something that deletes or breaks. */
  danger?: boolean
  disabled?: boolean
  /** The key that does the same thing, shown on the right. */
  shortcut?: string
  /** A link instead of an action. */
  href?: string
  onSelect?: () => void
}

export interface MenuProps {
  label: string
  items: (MenuItem | 'separator')[]
  icon?: IconName
  /** Button text. Without it, only the icon shows. */
  children?: React.ReactNode
  defaultOpen?: boolean
  /** The side of the button the list aligns with. */
  align?: 'start' | 'end'
  variant?: ButtonProps['variant']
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
                <span className="ih-option__text">{item.label}</span>
                {item.shortcut && <Kbd>{item.shortcut}</Kbd>}
              </AriaItem>
            ),
          )}
        </AriaMenu>
      </Popover>
    </MenuTrigger>
  )
}
