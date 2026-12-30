import * as React from 'react'
import {
  Button as AriaButton,
  ComboBox,
  ComboBoxStateContext,
  Input,
  Label,
  Text,
} from 'react-aria-components'

import { cx } from '../lib/cx'
import { hearBack, isGiven, keepPlace } from '../lib/focus'
import { useLabels } from '../lib/labels'
import { useIsOff } from '../lib/off'
import { isIn } from '../lib/search'
import { useFieldNote } from './field-note'
import { Icon } from './icon'
import { OptionList, toOption } from './option'
import { Popover } from './popover'
import type { SelectProps } from './select'

export interface ComboboxProps extends Omit<SelectProps, 'onChange' | 'defaultValue'> {
  /** The value at first, when the component keeps the state itself. */
  defaultValue?: string | null
  /** The new choice, or `null` when the field is cleared. */
  onChange?: (value: string | null) => void
  /** Help below the field, in gray. */
  hint?: string
  /** Replaces the hint and says how to fix it. Screen readers read it as soon as it appears. */
  error?: string
}

/** A choice in a long list, by typing a part of its name. */
export function Combobox({
  label,
  hideLabel,
  options,
  value,
  defaultValue,
  onChange,
  placeholder,
  hint,
  error,
  disabled,
  name,
  className,
}: ComboboxProps): React.JSX.Element {
  const labels = useLabels()
  const isOff = useIsOff(disabled)
  const frame = React.useRef<HTMLDivElement>(null)
  const note = useFieldNote(label, { hint, error })
  return (
    <ComboBox
      className={cx('ih-field', error && 'ih-field--error', className)}
      aria-label={hideLabel ? label : undefined}
      value={value}
      defaultValue={defaultValue}
      onChange={(key) => onChange?.(key === null ? null : String(key))}
      isDisabled={isOff}
      isInvalid={!!error}
      // It shows the error, and the app decides whether the form is sent. By default, the browser
      // refuses it as long as the error is there: an app that checks when it is sent never could.
      validationBehavior="aria"
      name={name}
      defaultFilter={isIn}
      allowsEmptyCollection
      onOpenChange={(isOpen, trigger) => {
        // Every choice is there again, so what is typed next looks for another one: it takes the place
        // of the text of the last choice.
        if (isOpen && trigger === 'manual') frame.current?.querySelector('input')?.select()
      }}
    >
      {!hideLabel && <Label className="ih-field__label">{label}</Label>}
      <div ref={frame} className="ih-input ih-input--combo" onFocus={hearBack}>
        <TextBox placeholder={placeholder} />
        <AriaButton aria-label={labels.showAll} className="ih-input__open">
          <Icon name="chevron-down" />
        </AriaButton>
      </div>
      {note && (
        <Text slot="description" className="ih-field__note">
          {note}
        </Text>
      )}
      {/* As wide as the whole field, its button included. */}
      <Popover triggerRef={frame} className="ih-pop--combo">
        <Choices options={options} />
      </Popover>
    </ComboBox>
  )
}

/**
 * The list. Once something is typed, React Aria shows copies of the groups in place of the groups. A
 * copy has something that reading on the first one throws: while an app is being written, React reads
 * both to compare them, and the app falls. The list starts again when it goes from one to the other.
 */
function Choices({ options }: Pick<ComboboxProps, 'options'>) {
  const labels = useLabels()
  const [first] = React.useContext(ComboBoxStateContext)?.collection ?? []
  const isCopied = first !== undefined && Object.getPrototypeOf(first) === Object.prototype
  return (
    <OptionList
      key={isCopied ? 'found' : 'every'}
      options={options.map(toOption)}
      renderEmptyState={() => <p className="ih-options__empty">{labels.noResult}</p>}
    />
  )
}

/** Where the reader types. Coming in opens the list, with every choice. */
function TextBox({ placeholder }: Pick<ComboboxProps, 'placeholder'>) {
  const state = React.useContext(ComboBoxStateContext)
  /** The reader has just come in, and the list is not open yet. */
  const [entered, setEntered] = React.useState(false)
  if (entered && state?.isOpen) setEntered(false)
  const open = React.useEffectEvent(() => state?.open(null, 'manual'))

  // A list closes when the page scrolls, and with Tab, the browser scrolls to a field that is out of the
  // window. A page says that it has scrolled right before it draws: the list opens after that.
  React.useEffect(() => {
    if (!entered) return
    const frame = requestAnimationFrame(open)
    return () => cancelAnimationFrame(frame)
  }, [entered])

  return (
    <Input
      ref={keepPlace}
      placeholder={placeholder}
      onFocus={({ currentTarget }) => {
        // Not when the focus comes back by itself, from a Dialog or a Toast that closes. React Aria
        // has `menuTrigger="focus"`, which makes no difference.
        if (state?.isFocused || isGiven()) return
        // At once, where the app asks for a smooth scroll: the list would close all along.
        currentTarget.scrollIntoView?.({ behavior: 'instant', block: 'nearest' })
        setEntered(true)
      }}
      onBlur={() => setEntered(false)}
    />
  )
}
