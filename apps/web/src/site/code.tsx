import { Button } from '@industrieh/ui-react'
import { Fragment, type ReactNode, useEffect, useMemo, useState } from 'react'

import { highlight, type Language, languageOf } from './highlight'

/** The code, each word in the color of its kind. */
function Highlighted({ code, language }: { code: string; language: Language }) {
  const lines = useMemo(() => highlight(code, language), [code, language])
  return lines.map((words, i) => (
    <Fragment key={i}>
      {i > 0 && '\n'}
      {words.map(({ text, color }, j) => (
        <span key={j} className={color}>
          {text}
        </span>
      ))}
    </Fragment>
  ))
}

export interface CodeProps {
  code: string
  /** Above the code, on the left: a file name, a language. */
  title?: ReactNode
  /** By default, from the file name in `title`, else TypeScript. */
  language?: Language
}

/** A block of code to read and copy. Its words take the color of their kind. */
export function Code({ code, title, language }: CodeProps) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  // The clipboard can be refused, outside HTTPS or by the browser: the button then stays as is.
  const copy = () => {
    navigator.clipboard.writeText(code.trim()).then(
      () => setCopied(true),
      () => {},
    )
  }

  return (
    <div className="min-w-0 overflow-hidden rounded-notice border border-line bg-block">
      <div className="flex min-h-11 items-center justify-between gap-3 border-b border-line bg-head py-1 pr-1.5 pl-4">
        <span className="truncate text-sm text-muted">{title}</span>
        <Button size="small" variant="ghost" icon={copied ? 'check' : 'copy'} onClick={copy}>
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </div>
      <pre className="m-0 overflow-x-auto p-4 font-mono text-sm leading-6">
        <code>
          <Highlighted code={code.trim()} language={language ?? languageOf(title)} />
        </code>
      </pre>
    </div>
  )
}
