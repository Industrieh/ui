import { Button } from '@industrieh/ui-react'
import { Fragment, type ReactNode, useEffect, useMemo, useRef, useState } from 'react'

import { highlight, type Language, languageOf, type Word } from './highlight'

const colored = (words: Word[]) =>
  words.map(({ text, color }, i) => (
    <span key={i} className={color}>
      {text}
    </span>
  ))

/** The code, each word in the color of its kind. */
function Highlighted({ code, language }: { code: string; language: Language }) {
  const lines = useMemo(() => highlight(code, language), [code, language])
  return lines.map((words, i) => (
    <Fragment key={i}>
      {i > 0 && '\n'}
      {language === 'shell' ? <Command words={words} /> : colored(words)}
    </Fragment>
  ))
}

/** The arguments of a command: its words, cut at each space. */
function argumentsOf(words: Word[]): Word[][] {
  const space = words.findIndex(({ text }) => text.trim() === '')
  if (space < 0) return [words]
  return [words.slice(0, space), ...argumentsOf(words.slice(space + 1))]
}

/** A command goes to the next line between two arguments, not in the middle of a name. */
function Command({ words }: { words: Word[] }) {
  return argumentsOf(words).map((argument, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <span className="inline-block">{colored(argument)}</span>
    </Fragment>
  ))
}

interface CodeProps {
  code: string
  /** Above the code, on the left: a file name, a language. */
  title?: ReactNode
  /** What the code is, for screen readers. By default, the title. */
  label?: string
  /** By default, from the file name in `title`, else TypeScript. */
  language?: Language
}

/** A block of code to read and copy. Its words take the color of their kind. */
export function Code({ code, title, label, language }: CodeProps) {
  const [copied, setCopied] = useState(false)
  const [scrolls, setScrolls] = useState(false)
  const pre = useRef<HTMLPreElement>(null)
  const name = label ?? (typeof title === 'string' ? title : 'the code')
  const kind = language ?? languageOf(title)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  // A long line scrolls in its block. The keyboard has to reach it then, and only then.
  useEffect(() => {
    const block = pre.current
    if (!block) return
    const watch = new ResizeObserver(() => setScrolls(block.scrollWidth > block.clientWidth))
    watch.observe(block)
    return () => watch.disconnect()
  }, [])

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
        <span className="min-w-0 text-sm text-muted [overflow-wrap:anywhere]">{title}</span>
        <Button
          size="small"
          variant="ghost"
          icon={copied ? 'check' : 'copy'}
          // Several blocks on a page: "Copy" alone does not say which one.
          label={`${copied ? 'Copied' : 'Copy'} ${name}`}
          onClick={copy}
        >
          {copied ? 'Copied' : 'Copy'}
        </Button>
        <span role="status" className="sr-only">
          {copied && 'Copied'}
        </span>
      </div>
      <pre
        ref={pre}
        {...(scrolls ? { tabIndex: 0, role: 'group', 'aria-label': name } : {})}
        // A command is copied, not read line by line: it wraps instead of being cut.
        className={`m-0 overflow-x-auto p-4 font-mono text-sm leading-6 focus-visible:-outline-offset-2 ${kind === 'shell' ? 'whitespace-pre-wrap [overflow-wrap:anywhere]' : ''}`}
      >
        <code>
          <Highlighted code={code.trim()} language={kind} />
        </code>
      </pre>
    </div>
  )
}
