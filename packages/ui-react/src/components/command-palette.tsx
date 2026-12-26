import * as React from 'react'
import {
  Autocomplete,
  Header,
  Input,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  Text,
  TextField,
} from 'react-aria-components'

import type { IconName } from '../icons'
import { useAnnounce } from '../lib/announce'
import { cx } from '../lib/cx'
import { showDialog, topDialog } from '../lib/dialogs'
import { giveFocus, noteOpener, useReturnFocus } from '../lib/focus'
import { useFormat } from '../lib/format'
import { isPaletteKey, usePaletteKey } from '../lib/keys'
import { useLabels } from '../lib/labels'
import { type Found, inGroups, search } from '../lib/search'
import { useValue } from '../lib/use-value'
import { Button } from './button'
import { Icon } from './icon'
import { Kbd } from './kbd'

/** A page to go to, or an action to do. */
export interface CommandItem {
  /** The name of the page, or the action, which starts with a verb. */
  label: string
  /** Below the text, in gray: where it is, or a few words about it. Searched too. */
  detail?: string
  /** Before the text. */
  icon?: IconName
  /** The title it goes under. The items of a group do not have to follow each other. */
  group?: string
  /** Other words that find it, never shown: "modal" for a Dialog. */
  keywords?: string[]
  /** Only there once something is typed: the parts of a page, when the list starts with the pages. */
  searchOnly?: boolean
  /** The key that does the same thing, shown on the right. */
  shortcut?: string
  /** A page to go to, instead of an action. */
  href?: string
  /** The item was chosen. The palette closes by itself. */
  onSelect?: () => void
}

export interface CommandPaletteProps {
  /** What is searched: "Search the docs". On the button, and in the field. */
  label: string
  /** Everything that can be found. What fits best comes first, then the order of this list. */
  items: CommandItem[]
  /** Shown or not, when the app holds it: to open it from another place too. */
  open?: boolean
  /** The button or the key opens it. Escape, a click outside or a choice closes it. */
  onOpenChange?: (open: boolean) => void
  /**
   * What is typed, when the app searches by itself: `items` is then what it found, in its order. An
   * empty text each time it opens.
   */
  onSearch?: (text: string) => void
  /** The app is still searching. Without an item, it says so instead of "No result". */
  busy?: boolean
  /** Added to the button, to set its width. On a phone, it is only an icon. */
  className?: string
}

/** Goes to any page and does any action, by typing a part of its name. Ctrl K opens it. */
export function CommandPalette({
  label,
  open: held,
  onOpenChange,
  className,
  ...rest
}: CommandPaletteProps): React.JSX.Element {
  const [open, setOpen] = useValue(held, false, onOpenChange)
  const palette = React.useRef<HTMLDialogElement>(null)
  const { name, pressed } = usePaletteKey()

  const onKeyInPage = React.useEffectEvent((e: KeyboardEvent) => {
    // An editor of text can have its own use for it, and what a Dialog asks comes first.
    if (
      !isPaletteKey(e) ||
      e.defaultPrevented ||
      (topDialog() ?? palette.current) !== palette.current
    )
      return
    e.preventDefault()
    if (!e.repeat) setOpen(!open)
  })
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => onKeyInPage(e)
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <>
      <button
        type="button"
        className={cx('ih-input ih-input--button ih-palette-button', className)}
        aria-label={label}
        aria-haspopup="dialog"
        aria-keyshortcuts={pressed}
        onClick={() => setOpen(true)}
      >
        <Icon name="search" />
        <span className="ih-palette-button__text">{label}</span>
        <span aria-hidden className="ih-palette-button__key">
          <Kbd>{name}</Kbd>
        </span>
      </button>
      {open && <Panel ref={palette} label={label} onClose={() => setOpen(false)} {...rest} />}
    </>
  )
}

interface PanelProps extends Pick<CommandPaletteProps, 'label' | 'items' | 'onSearch' | 'busy'> {
  onClose: () => void
  ref: React.RefObject<HTMLDialogElement | null>
}

/** What is open: it starts again each time. */
function Panel({ label, items, onSearch, busy, onClose, ref }: PanelProps) {
  const labels = useLabels()
  const format = useFormat()
  const field = React.useRef<HTMLInputElement>(null)
  const [text, setText] = React.useState('')
  /** Whether what is pressed goes to a new tab: the reader stays here. */
  const elsewhere = React.useRef(false)
  /** A text can be selected from the field to the outside: only what starts there closes. */
  const outside = React.useRef(false)

  React.useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    noteOpener(dialog)
    const close = showDialog(dialog)
    giveFocus(field.current, true)
    return close
  }, [ref])
  const { onFocus } = useReturnFocus()

  const tellSearch = React.useEffectEvent((typed: string) => onSearch?.(typed))
  React.useEffect(() => tellSearch(text), [text])

  const found: Found<CommandItem>[] = onSearch
    ? items.map((item, id) => ({ id, item }))
    : search(items, text)
  const { groups, more } = inGroups(found)
  const first = groups[0]?.items[0]
  /** React Aria goes to the first row when it is another one: at each letter, even the same is. */
  const idOf = (row: Found<CommandItem>) => (row === first ? `first ${text}` : row.id)
  const nothing = busy ? labels.searching : labels.noResult
  useAnnounce(found.length === 0 ? nothing : '')

  const choose = ({ href, onSelect }: CommandItem) => {
    if (!href || !elsewhere.current) onClose()
    // React Aria gives the focus to the link that it follows.
    else queueMicrotask(() => giveFocus(field.current, true))
    onSelect?.()
  }
  const noteKeys = (e: React.KeyboardEvent | React.PointerEvent) => {
    elsewhere.current = e.ctrlKey || e.metaKey || e.shiftKey || e.altKey
  }
  // React Aria chooses the first row at each letter, but none for a text that is pasted or erased:
  // Enter would do nothing.
  const chooseFirst = (e: React.KeyboardEvent) => {
    const { key, target, currentTarget, nativeEvent } = e
    if (key !== 'Enter' || nativeEvent.isComposing || target !== field.current || !text) return
    if (currentTarget.querySelector('.ih-option[data-focused]')) return
    // The button behind has the focus by the end of this key, and would open it again.
    e.preventDefault()
    const { ctrlKey, metaKey, shiftKey, altKey } = e
    const click = { bubbles: true, cancelable: true, ctrlKey, metaKey, shiftKey, altKey }
    currentTarget.querySelector('.ih-option')?.dispatchEvent(new MouseEvent('click', click))
  }

  return (
    // The keyboard has Escape to close it.
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events
    <dialog
      ref={ref}
      aria-label={label}
      className="ih-box ih-dialog ih-palette"
      onFocus={onFocus}
      onKeyDownCapture={(e) => {
        noteKeys(e)
        chooseFirst(e)
      }}
      onPointerDownCapture={(e) => {
        noteKeys(e)
        outside.current = e.target === e.currentTarget
      }}
      onClick={(e) => {
        if (outside.current && e.target === e.currentTarget) onClose()
      }}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      // A second Escape closes it whatever the app says: it is told.
      onClose={() => {
        if (ref.current && !ref.current.open) onClose()
      }}
    >
      <Autocomplete inputValue={text} onInputChange={setText}>
        <div className="ih-palette__head">
          <TextField aria-label={label} className="ih-input ih-palette__field">
            {busy ? (
              <span className="ih-spin">
                <Icon name="refresh" />
              </span>
            ) : (
              <Icon name="search" />
            )}
            <Input ref={field} placeholder={label} />
          </TextField>
          <Button variant="ghost" icon="close" label={labels.close} onClick={() => onClose()} />
        </div>
        <ListBox
          aria-label={label}
          className="ih-options ih-palette__list"
          shouldFocusOnHover
          renderEmptyState={() => <p className="ih-options__empty">{nothing}</p>}
        >
          {groups.map(({ title, items: rows }) =>
            title ? (
              <ListBoxSection key={title} id={`group ${title}`} className="ih-palette__group">
                <Header className="ih-palette__title">{title}</Header>
                {rows.map((row) => (
                  <Row key={idOf(row)} id={idOf(row)} item={row.item} onChoose={choose} />
                ))}
              </ListBoxSection>
            ) : (
              rows.map((row) => (
                <Row key={idOf(row)} id={idOf(row)} item={row.item} onChoose={choose} />
              ))
            ),
          )}
        </ListBox>
        {more > 0 && (
          <p className="ih-palette__more">
            {format.number(more)} {labels.moreFound}
          </p>
        )}
      </Autocomplete>
    </dialog>
  )
}

interface RowProps {
  id: string | number
  item: CommandItem
  onChoose: (item: CommandItem) => void
}

function Row({ id, item, onChoose }: RowProps) {
  return (
    <ListBoxItem
      id={id}
      textValue={item.label}
      href={item.href}
      onAction={() => onChoose(item)}
      className="ih-option"
    >
      {item.icon && <Icon name={item.icon} />}
      <span className="ih-palette__text">
        <Text slot="label">{item.label}</Text>
        {item.detail && (
          <Text slot="description" className="ih-palette__detail">
            {item.detail}
          </Text>
        )}
      </span>
      {item.shortcut && <Kbd>{item.shortcut}</Kbd>}
    </ListBoxItem>
  )
}
