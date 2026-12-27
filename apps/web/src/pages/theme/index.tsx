import { Button, Menu, Segmented, Tabs, Toast } from '@industrieh/ui-react'
import { useDeferredValue, useEffect, useEffectEvent, useMemo, useState } from 'react'

import { useCopy } from '../../../../../packages/ui-react/src/lib/copy'
import { href } from '../../site/route'
import { asOptions, SCREENS, THEMES, useSettings } from '../../site/settings'
import { readColor, wrongWith } from '../../theme/browser'
import { isLow, measure } from '../../theme/checks'
import { decodeTheme, encodeTheme } from '../../theme/share'
import { isSameTheme, type Theme, type Values, writeTheme } from '../../theme/values'
import { ChecksTab } from './checks-tab'
import { ColorsTab } from './colors-tab'
import { FileTab } from './file-tab'
import { Preview } from './preview'
import { QuickTab } from './quick-tab'
import { ShapesTab } from './shapes-tab'
import { useTheme } from './use-theme'

type Tab = 'quick' | 'colors' | 'shapes' | 'checks' | 'file'

interface Message {
  text: string
  tone?: 'ok' | 'danger'
  /** Brings back the theme that was replaced. */
  undo?: () => void
}

const PANES = [
  { value: 'edit', label: 'Edit' },
  { value: 'preview', label: 'Preview' },
]

/** The page where a theme is made, next to an app that wears it. */
export function ThemeEditor({ shared }: { shared: string | undefined }) {
  const site = useSettings()
  const theme = useTheme()
  const { values, set } = theme
  const [mode, setMode] = useState<Theme>(site.theme)
  const [screen, setScreen] = useState('computer')
  /** On a narrow screen, only one of the two is there. */
  const [pane, setPane] = useState('edit')
  const [tab, setTab] = useState<Tab>('quick')
  const [open, setOpen] = useState<string | null>(null)
  /** `id`: the same words said again are another message, which stays as long as the first. */
  const [message, setMessage] = useState<(Message & { id: number }) | null>(null)

  // The settings and the preview move first, the measures follow.
  const measured = useDeferredValue(values)
  const checks = useMemo(() => measure(measured, readColor), [measured])
  const low = checks.filter(isLow)
  const wrong = useMemo(
    () =>
      Object.entries(measured).flatMap(([name, value]) => {
        const why = wrongWith(measured, name, value)
        return why === null ? [] : [{ name, why }]
      }),
    [measured],
  )

  const say = (next: Message) => setMessage((last) => ({ ...next, id: (last?.id ?? 0) + 1 }))
  const replace = (next: Values, text: string) => {
    // Not the last step: other changes can come before the button is used.
    const undo = () => {
      set(values)
      setMessage(null)
    }
    set(next)
    say({ text, undo: isSameTheme(next, values) ? undefined : undo })
  }
  const edit = (name: string, side?: Theme) => {
    if (side) setMode(side)
    setOpen(name)
    setTab(name.startsWith('--color-') ? 'colors' : 'shapes')
  }

  // A theme that someone sent: it takes the place of the current one, which can come back.
  const receive = useEffectEvent((found: Values | null) => {
    if (found) replace(found, 'Theme opened from its link')
    else say({ text: 'This link holds no theme', tone: 'danger' })
    // The address would soon no longer be the one of this theme. The site has to hear about it:
    // the same link can be opened again.
    location.replace(href({ page: 'theme' }))
  })
  useEffect(() => {
    if (shared === undefined) return
    let left = false
    const openIt = async () => {
      const found = await decodeTheme(shared)
      if (!left) receive(found)
    }
    void openIt()
    return () => {
      left = true
    }
  }, [shared])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h1>Theme editor</h1>
        <p className="max-w-[70ch] text-muted">
          Make a theme for your app, light and dark. It is one file of Tailwind 4: copy it in{' '}
          <code className="font-mono text-sm">theme.css</code>,{' '}
          <a href={href({ page: 'start', section: 'theme' })}>import it</a>, and every component
          follows.
        </p>
      </div>

      <div className="z-10 -my-1 flex flex-wrap items-center gap-2 py-3 lg:sticky lg:top-0 lg:bg-ground lg:bg-page lg:bg-fixed">
        <Segmented
          label="Theme of the preview"
          value={mode}
          onChange={(id) => setMode(id === 'light' ? 'light' : 'dark')}
          options={asOptions(THEMES)}
        />
        <div className="hidden md:block">
          <Segmented
            label="Screen of the preview"
            value={screen}
            onChange={setScreen}
            options={asOptions(SCREENS)}
          />
        </div>
        <Actions
          theme={theme}
          onReset={() => replace({}, 'Back to the default theme')}
          onMessage={say}
        />
      </div>

      <div className="lg:hidden">
        <Segmented label="Shown" value={pane} onChange={setPane} options={PANES} />
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
        <div className={pane === 'edit' ? 'min-w-0' : 'hidden min-w-0 lg:block'}>
          <Tabs
            boxed
            label="Settings of the theme"
            value={tab}
            onChange={(id) => setTab(id as Tab)}
            items={[
              {
                id: 'quick',
                label: 'Quick',
                content: (
                  <QuickTab
                    theme={theme}
                    mode={mode}
                    onStart={(next, label) => replace(next, `Started from ${label}`)}
                  />
                ),
              },
              {
                id: 'colors',
                label: 'Colors',
                content: (
                  <ColorsTab
                    theme={theme}
                    checks={checks}
                    open={open}
                    onOpen={setOpen}
                    onMode={setMode}
                  />
                ),
              },
              { id: 'shapes', label: 'Shapes', content: <ShapesTab theme={theme} open={open} /> },
              {
                id: 'checks',
                label: 'Checks',
                count: low.length + wrong.length || undefined,
                content: <ChecksTab theme={theme} low={low} wrong={wrong} onEdit={edit} />,
              },
              {
                id: 'file',
                label: 'File',
                content: (
                  <FileTab
                    theme={theme}
                    onImport={(next, from) => replace(next, `Theme read from ${from}`)}
                  />
                ),
              },
            ]}
          />
        </div>
        <div
          className={`h-[75dvh] min-w-0 lg:sticky lg:top-[68px] lg:block lg:h-[calc(100dvh-88px)] ${pane === 'preview' ? '' : 'hidden'} ${screen === 'phone' ? 'overflow-y-auto' : ''}`}
        >
          <Preview values={values} mode={mode} phone={screen === 'phone'} />
        </div>
      </div>

      {message && (
        <Toast
          key={message.id}
          tone={message.tone}
          action={message.undo && { label: 'Undo', onSelect: message.undo }}
          duration={20_000}
          onClose={() => setMessage(null)}
        >
          {message.text}
        </Toast>
      )}
    </div>
  )
}

/** Gives the file to the browser, which keeps it with the other downloads. */
function download(text: string): void {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([text], { type: 'text/css' }))
  link.download = 'theme.css'
  link.click()
  // Not at once: a browser can ask first where to keep it.
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
}

function Actions({
  theme,
  onReset,
  onMessage,
}: {
  theme: ReturnType<typeof useTheme>
  onReset: () => void
  onMessage: (message: Message) => void
}) {
  const { values, undo, redo, canUndo, canRedo } = theme
  const [copied, copy] = useCopy(writeTheme(values))
  const untouched = isSameTheme(values, {})

  const share = async () => {
    const code = await encodeTheme(values)
    const address = new URL(href({ page: 'theme', shared: code }), location.href).href
    try {
      await navigator.clipboard.writeText(address)
      onMessage({ text: 'Link copied. It holds the whole theme.' })
    } catch {
      onMessage({ text: 'The browser did not let the link be copied', tone: 'danger' })
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2 md:ml-auto">
      <Button icon="undo" label="Undo" disabled={!canUndo} onClick={undo} />
      <Button icon="redo" label="Redo" disabled={!canRedo} onClick={redo} />
      <Menu
        label="More"
        items={[
          {
            label: 'Copy a link to this theme',
            icon: 'external',
            // It would hold nothing.
            disabled: untouched,
            onSelect: () => void share(),
          },
          {
            label: 'Download theme.css',
            icon: 'download',
            onSelect: () => download(writeTheme(values)),
          },
          'separator',
          {
            label: 'Start over',
            icon: 'trash',
            danger: true,
            disabled: untouched,
            onSelect: onReset,
          },
        ]}
      />
      <Button variant="primary" icon={copied ? 'check' : 'copy'} onClick={() => copy()}>
        {copied ? 'Copied' : 'Copy theme.css'}
      </Button>
      <span role="status" className="sr-only">
        {copied && 'Copied'}
      </span>
    </div>
  )
}
