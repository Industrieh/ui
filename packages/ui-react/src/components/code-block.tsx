import * as React from 'react'

import { useAnnounce } from '../lib/announce'
import { useCopy } from '../lib/copy'
import { cx } from '../lib/cx'
import { hasContent } from '../lib/has-content'
import { type CodeLanguage, type CodeWord, highlight, languageOf } from '../lib/highlight'
import { useScrolls } from '../lib/in-view'
import { useLabels } from '../lib/labels'
import { Button } from './button'

export interface CodeBlockProps {
  /** The code, as it is written. The empty lines around it are left out. */
  code: string
  /** Above the code: the name of its file, or a choice, like the tool of a command. */
  title?: React.ReactNode
  /** What it is written in. By default, what the file name in `title` says, else `typescript`. */
  language?: CodeLanguage
  /** What the code is, for screen readers, after "Copy". By default, the `title` when it is a text. */
  label?: string
  /** The button that copies it. `false` for a code to look at, not to use. */
  copy?: boolean
  /** Without an outline: it is a part of something that has one. */
  bare?: boolean
}

/** A code to read and to copy. Its words have the color of their kind. */
export function CodeBlock({
  code,
  title,
  language,
  label,
  copy = true,
  bare,
}: CodeBlockProps): React.JSX.Element {
  const labels = useLabels()
  const box = React.useRef<HTMLPreElement>(null)
  const scrolls = useScrolls(box)
  const text = code.replaceAll(/^\s*\n|\s+$/g, '')
  const kind = language ?? languageOf(title)
  const lines = React.useMemo(() => highlight(text, kind), [text, kind])
  const titled = hasContent(title)
  const name = label ?? (typeof title === 'string' && title ? title : labels.code)

  return (
    <div className={cx('ih-code', bare && 'ih-code--bare')}>
      {titled && (
        <div className="ih-code__head">
          <span className="ih-code__title">{title}</span>
          {copy && <Copy text={text} name={name} />}
        </div>
      )}
      {!titled && copy && (
        <div className="ih-code__corner">
          <Copy text={text} name={name} iconOnly />
        </div>
      )}
      <pre
        ref={box}
        className={cx('ih-code__text', kind === 'shell' && 'ih-code__text--wrap')}
        // The keyboard has to reach a long line to read its end. Without one, there is nothing to do.
        {...(scrolls ? { tabIndex: 0, role: 'group', 'aria-label': name } : {})}
      >
        <code>
          {lines.map((words, i) => (
            <React.Fragment key={i}>
              {i > 0 && '\n'}
              {words.map((word, at) => (
                <Word key={at} {...word} whole={kind === 'shell'} />
              ))}
            </React.Fragment>
          ))}
        </code>
      </pre>
    </div>
  )
}

/** `whole`: a command goes to the next line between two words, not in the middle of a name. */
function Word({ text, kind, whole }: CodeWord & { whole: boolean }) {
  const together = whole && kind !== 'comment' && text.trim() !== ''
  if (!kind && !together) return text
  return <span className={cx(kind && `ih-code__${kind}`, together && 'ih-code__word')}>{text}</span>
}

/** Several blocks on a page: "Copy" alone would not say which one. */
function Copy({ text, name, iconOnly }: { text: string; name: string; iconOnly?: boolean }) {
  const labels = useLabels()
  const [copied, copy] = useCopy(text)
  const word = copied ? labels.copied : labels.copy
  useAnnounce(copied ? labels.copied : undefined)
  return (
    <Button
      size="small"
      variant="ghost"
      icon={copied ? 'check' : 'copy'}
      label={`${word} ${name}`}
      onClick={() => copy()}
    >
      {iconOnly ? undefined : word}
    </Button>
  )
}
