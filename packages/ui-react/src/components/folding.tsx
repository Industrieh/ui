import * as React from 'react'

import { cx } from '../lib/cx'
import type { Fold } from '../lib/fold'
import { hasContent } from '../lib/has-content'
import { toneIcon, type Tone, useToneLabel } from '../lib/tone'
import { Icon } from './icon'

/** What a Box and a Section take to open and close. */
export interface FoldingProps {
  /**
   * It opens and closes with a press on its header, on its own: several can be open at once. It needs
   * a `title`. What it holds stays in the page while it is closed: nothing typed there is lost.
   */
  collapsible?: boolean
  /** Open or closed, when the app holds it. Without it, the component keeps its own. */
  open?: boolean
  /** Open at first, when the component keeps the state itself. */
  defaultOpen?: boolean
  /** Whether it opens, or closes. */
  onOpenChange?: (open: boolean) => void
  /** What it holds, in a few words, below the title. Only there while it is closed. */
  summary?: React.ReactNode
  /** The state that the summary tells. Adds its color and its icon. */
  summaryTone?: Tone
}

interface FoldingHeadProps extends Pick<FoldingProps, 'summary' | 'summaryTone'> {
  fold: Fold
  /** The tag of the title. */
  Heading: 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  className: string
  /** On the right of the title. What can be pressed there is pressed on its own. */
  aside?: React.ReactNode
  /** The title. */
  children: React.ReactNode
}

/** Internal: the header of a Box or of a Section that opens and closes. All of it can be pressed. */
export function FoldingHead({
  fold,
  Heading,
  className,
  aside,
  summary,
  summaryTone,
  children,
}: FoldingHeadProps): React.JSX.Element {
  const toneLabel = useToneLabel()
  const summaryId = React.useId()
  const summed = hasContent(summary)
  return (
    <div className={cx(className, 'ih-folding')}>
      <Heading>
        <button
          type="button"
          {...fold.button}
          className="ih-folding__button"
          aria-describedby={summed && !fold.isOpen ? summaryId : undefined}
        >
          {children}
        </button>
      </Heading>
      {aside}
      <FoldingMark />
      {summed && (
        <div
          id={summaryId}
          hidden={fold.isOpen}
          className={`ih-folding__summary ih-${summaryTone ?? 'muted'}`}
        >
          {summaryTone && <Icon name={toneIcon[summaryTone]} label={toneLabel(summaryTone)} />}
          <span>{summary}</span>
        </div>
      )}
    </div>
  )
}

/** The arrow at the end of what opens and closes. It turns with the button next to it. */
export function FoldingMark(): React.JSX.Element {
  return (
    <span className="ih-folding__mark">
      <Icon name="chevron-down" />
    </span>
  )
}
