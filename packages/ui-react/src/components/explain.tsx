import * as React from 'react'
import { Dialog, DialogTrigger, Pressable } from 'react-aria-components'

import { cx } from '../lib/cx'
import { hasContent } from '../lib/has-content'
import { Icon } from './icon'
import { Popover } from './popover'

export interface ExplainProps {
  /** Why, or how: a sentence or two. */
  text: React.ReactNode
  /** The name of the button, for screen readers: "About the total". Required without `children`. */
  label?: string
  /** Where it opens. It moves to the other side when there is no room. */
  side?: 'top' | 'bottom'
  /** A word or a number of the text, to press. Without it, a small icon. */
  children?: React.ReactNode
}

/** A short explanation, that opens with a press: on a phone too, where nothing can be hovered. */
export function Explain({ text, label, side = 'top', children }: ExplainProps): React.JSX.Element {
  const id = React.useId()
  const worded = hasContent(children)
  return (
    <DialogTrigger>
      <Pressable>
        <button
          type="button"
          className={cx('ih-explain', !worded && 'ih-explain--icon')}
          aria-label={label}
        >
          {worded ? children : <Icon name="info" />}
        </button>
      </Pressable>
      <Popover placement={side} className="ih-pop--text">
        {/* The focus goes to it: a screen reader reads it all. */}
        <Dialog aria-describedby={id} className="ih-explain__text">
          <div id={id}>{text}</div>
        </Dialog>
      </Popover>
    </DialogTrigger>
  )
}
