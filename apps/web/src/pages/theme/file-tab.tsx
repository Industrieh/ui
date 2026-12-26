import { Button, Notice } from '@industrieh/ui-react'
import { useRef, useState } from 'react'

import { readTheme, type Values, writeTheme } from '../../theme/values'
import type { ThemeState } from './use-theme'

interface FileTabProps {
  theme: ThemeState
  /** A whole theme takes the place of the current one. */
  onImport: (values: Values, from: string) => void
}

/** `theme.css`, to read, to write and to replace. */
export function FileTab({ theme: { values, set }, onImport }: FileTabProps) {
  /** The text as it was written, for as long as the theme is the one it gave. */
  const [draft, setDraft] = useState<{ text: string; gave: Values } | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const text = draft?.gave === values ? draft.text : writeTheme(values)
  const { unknown, extra } = readTheme(text)

  const write = (next: string) => {
    const gave = readTheme(next).values
    setDraft({ text: next, gave })
    set(gave, 'file')
  }

  const replace = (next: string, from: string) => {
    const gave = readTheme(next).values
    setDraft({ text: next, gave })
    onImport(gave, from)
  }

  return (
    <div className="flex flex-col gap-4 p-4">
      <p id="theme-file-hint" className="text-muted">
        Only what your theme changes. Paste another{' '}
        <code className="font-mono text-sm">theme.css</code> here: it takes the place of this one.
      </p>
      <textarea
        aria-label="theme.css"
        aria-describedby="theme-file-hint"
        className="h-[420px] w-full resize-y rounded-control border border-control bg-well p-3 font-mono text-sm leading-6 whitespace-pre pointer-coarse:text-base"
        spellCheck={false}
        value={text}
        onChange={(e) => write(e.currentTarget.value)}
        onPaste={(e) => {
          const pasted = e.clipboardData.getData('text')
          if (!pasted.includes('@theme')) return
          e.preventDefault()
          replace(pasted, 'the clipboard')
        }}
      />
      {unknown.length > 0 && (
        <Notice tone="warn" title="Names that no theme has">
          {`${unknown.join(', ')}. The list is closed: nothing would change, so they are left out.`}
        </Notice>
      )}
      {extra && (
        <Notice tone="warn" title="More than a theme">
          Only the variables of <code className="font-mono text-sm">@theme</code> are read. The
          rules around them are left out.
        </Notice>
      )}
      <Button icon="upload" className="self-start" onClick={() => input.current?.click()}>
        Open a file
      </Button>
      <input
        ref={input}
        type="file"
        accept=".css,text/css"
        hidden
        onChange={async (e) => {
          const { currentTarget } = e
          const [file] = currentTarget.files ?? []
          if (file) replace(await file.text(), file.name)
          // The same file can be opened again after a change.
          currentTarget.value = ''
        }}
      />
    </div>
  )
}
