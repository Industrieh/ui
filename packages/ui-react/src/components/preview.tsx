import * as React from 'react'

import { cx } from '../lib/cx'
import { hasContent } from '../lib/has-content'
import type { CodeLanguage } from '../lib/highlight'
import { useLabels } from '../lib/labels'
import { CodeBlock } from './code-block'
import { Tabs } from './tabs'

export interface PreviewProps {
  /** What is shown, for screen readers: "A box with two actions". */
  label: string
  /** The thing itself, running: a component, a drawing. */
  children: React.ReactNode
  /** The code that gives it, shown under it. */
  code?: string
  /** Above the code: the name of its file, as in a CodeBlock. */
  title?: React.ReactNode
  /** What the code is written in. By default, what the file name in `title` says, else `typescript`. */
  language?: CodeLanguage
  /** The code in a tab of its own. For a long one, which would push the rest of the page away. */
  tabs?: boolean
  /** Without space around what is shown: a picture that goes to the edges. */
  flush?: boolean
  /** Under the frame: what to look at. */
  caption?: React.ReactNode
}

/** Something that runs in the page, and the code that gives it. */
export function Preview({
  label,
  children,
  code,
  title,
  language,
  tabs,
  flush,
  caption,
}: PreviewProps): React.JSX.Element {
  const labels = useLabels()
  const stage = (
    <div className={cx('ih-preview__stage', flush && 'ih-preview__stage--flush')}>
      {/* A block, so that a lone button keeps its width. */}
      <div>{children}</div>
    </div>
  )
  const block = (bare: boolean) =>
    code && <CodeBlock code={code} title={title} language={language} bare={bare} />

  return (
    <figure className="ih-preview" aria-label={label}>
      {tabs && code ? (
        <Tabs
          label={label}
          items={[
            {
              id: 'preview',
              label: labels.preview,
              content: <div className="ih-preview__frame">{stage}</div>,
            },
            { id: 'code', label: labels.codeTab, content: block(false) },
          ]}
        />
      ) : (
        <div className="ih-preview__frame">
          {stage}
          {block(true)}
        </div>
      )}
      {hasContent(caption) && <figcaption className="ih-preview__caption">{caption}</figcaption>}
    </figure>
  )
}
