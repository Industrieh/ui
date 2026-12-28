import * as React from 'react'

import { hasContent } from '../lib/has-content'
import { useRoom } from '../lib/in-view'
import { useLabels } from '../lib/labels'
import { InPageContext } from '../lib/level'
import { BackButton, type BackProps } from './back-button'
import { Button } from './button'

export interface ScreenBarProps extends BackProps {
  /** The name of the screen, on one line. Too long, it is cut, but screen readers read it whole. */
  title: string
  /** The close button, on the right, for a task that can be left at any time. */
  onClose?: () => void
  /** On the right of the title: two or three buttons with only an icon. */
  aside?: React.ReactNode
  /** Below the title, and always in sight like it: `plain` Stats, a StepNav. One or two lines. */
  children?: React.ReactNode
}

/** The top of a screen that takes the whole window, for one task: the way out, and its title. */
export function ScreenBar({
  title,
  onClose,
  aside,
  children,
  ...back
}: ScreenBarProps): React.JSX.Element {
  const labels = useLabels()
  const bar = React.useRef<HTMLElement>(null)
  useRoom(bar, 'top')
  const Title = React.useContext(InPageContext) ? 'h2' : 'h1'
  return (
    <header ref={bar} className="ih-screenbar">
      <div className="ih-screenbar__top">
        <BackButton {...back} bar={bar} iconOnly />
        <Title className="ih-screenbar__title">{title}</Title>
        {hasContent(aside) && <div className="ih-screenbar__aside">{aside}</div>}
        {onClose && (
          <Button variant="ghost" icon="close" label={labels.close} onClick={() => onClose()} />
        )}
      </div>
      {hasContent(children) && <div className="ih-screenbar__more">{children}</div>}
    </header>
  )
}
