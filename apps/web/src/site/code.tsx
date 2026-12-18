import { Button } from '@industrieh/ui-react'
import { type ReactNode, useEffect, useState } from 'react'

export interface CodeProps {
  code: string
  /** Above the code, on the left: a file name, a language. */
  title?: ReactNode
}

/** A block of code to read and copy. No colors: they would only decorate. */
export function Code({ code, title }: CodeProps) {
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
        <code>{code.trim()}</code>
      </pre>
    </div>
  )
}
