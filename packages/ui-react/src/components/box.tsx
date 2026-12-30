import * as React from 'react'

import { cx } from '../lib/cx'
import { useFold } from '../lib/fold'
import { hasContent } from '../lib/has-content'
import { LevelContext, useHeading } from '../lib/level'
import { Counter } from './counter'
import { FoldingHead, type FoldingProps } from './folding'

interface BoxLook extends Omit<React.ComponentProps<'section'>, 'title'> {
  /** The header. There is none when `title` and `aside` are both missing. */
  title?: React.ReactNode
  /**
   * The level of the title, for screen readers: one below what holds the box by default, 2 in a page.
   * Give it when the box is under a title of your own.
   */
  level?: 2 | 3 | 4 | 5 | 6
  /** A number next to the title: how many items it holds. */
  count?: React.ReactNode
  /** Right side of the header: a button, a link or a filter. */
  aside?: React.ReactNode
  /** Removes the inner padding, for a list or a table. */
  flush?: boolean
  /** Dashboard screen: stays dark in both themes. One per page. */
  screen?: boolean
  /** Below the content, behind a line: a link, a total. */
  footer?: React.ReactNode
}

export type BoxProps = BoxLook & FoldingProps

/** The box: a thin line, a header, some content. */
export function Box({
  title,
  level,
  count,
  aside,
  flush,
  screen,
  footer,
  collapsible,
  open,
  defaultOpen,
  onOpenChange,
  summary,
  summaryTone,
  className,
  children,
  ...rest
}: BoxProps): React.JSX.Element {
  const { Heading, inside } = useHeading({ title, level })
  const fold = useFold({ open, defaultOpen, onOpenChange })
  const titled = hasContent(title)
  // Without a title, nothing would name its button.
  const folds = collapsible && titled

  const name = (
    <>
      {title}
      {hasContent(count) && <Counter>{count}</Counter>}
    </>
  )
  const right = hasContent(aside) && <div className="ih-box__aside">{aside}</div>
  const content = (
    <>
      {hasContent(children) && (
        <div className={cx('ih-box__body', flush && 'ih-box__body--flush')}>
          <LevelContext value={inside}>{children}</LevelContext>
        </div>
      )}
      {hasContent(footer) && <div className="ih-box__foot">{footer}</div>}
    </>
  )
  return (
    <section
      {...rest}
      {...(screen ? { 'data-theme': 'dark' } : {})}
      className={cx('ih-box', screen && 'ih-screen', className)}
    >
      {folds && (
        <FoldingHead
          fold={fold}
          Heading={Heading}
          className="ih-box__head"
          aside={right}
          summary={summary}
          summaryTone={summaryTone}
        >
          {name}
        </FoldingHead>
      )}
      {!folds && (titled || hasContent(aside)) && (
        <div className="ih-box__head">
          {titled ? (
            <Heading>{name}</Heading>
          ) : (
            // Keeps `aside` on the right.
            <span />
          )}
          {right}
        </div>
      )}
      {folds ? <div {...fold.body}>{content}</div> : content}
    </section>
  )
}
