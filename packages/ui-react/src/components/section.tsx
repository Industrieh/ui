import * as React from 'react'

import { useFold } from '../lib/fold'
import { hasContent } from '../lib/has-content'
import { LevelContext, useHeading } from '../lib/level'
import { FoldingHead, type FoldingProps } from './folding'

interface SectionLook {
  /** A small title at the top of the part. */
  title?: React.ReactNode
  /** The content of the part. */
  children: React.ReactNode
}

export type SectionProps = SectionLook & FoldingProps

/** A part of a flush box, separated by a line. */
export function Section({
  title,
  children,
  collapsible,
  open,
  defaultOpen,
  onOpenChange,
  summary,
  summaryTone,
}: SectionProps): React.JSX.Element {
  const { Heading, inside } = useHeading({ title })
  const fold = useFold({ open, defaultOpen, onOpenChange })
  const titled = hasContent(title)
  const content = <LevelContext value={inside}>{children}</LevelContext>

  // Without a title, nothing would name its button.
  if (collapsible && titled)
    return (
      <section className="ih-section ih-section--folds">
        <FoldingHead
          fold={fold}
          Heading={Heading}
          className="ih-section__head"
          summary={summary}
          summaryTone={summaryTone}
        >
          {title}
        </FoldingHead>
        <div {...fold.body} className="ih-section__body">
          {content}
        </div>
      </section>
    )
  return (
    <section className="ih-section">
      {titled && <Heading>{title}</Heading>}
      {content}
    </section>
  )
}
