import { useEffect, useRef, useState } from 'react'

import { PhoneFrame } from '../../site/phone'
import { phoneUrl, THEME_SCREEN } from '../../site/route'
import { useSettings } from '../../site/settings'
import { previewCss, type Theme, type Values } from '../../theme/values'
import { READY, type Wear } from './channel'

interface PreviewProps {
  values: Values
  mode: Theme
  /** Shown 390px wide, in a phone. */
  phone: boolean
}

/** An app that wears the theme. In a page of its own: the editor stays readable whatever it does. */
export function Preview({ values, mode, phone }: PreviewProps) {
  const { locale } = useSettings()
  const frame = useRef<HTMLIFrameElement>(null)
  /** How many times the page of the preview started: it asks for the theme each time. */
  const [starts, setStarts] = useState(0)

  useEffect(() => {
    const listen = (e: MessageEvent) => {
      if (e.source === frame.current?.contentWindow && e.data === READY)
        setStarts((count) => count + 1)
    }
    addEventListener('message', listen)
    return () => removeEventListener('message', listen)
  }, [])

  useEffect(() => {
    if (starts === 0) return
    const wear: Wear = { type: 'ih-theme', css: previewCss(values), mode, locale }
    frame.current?.contentWindow?.postMessage(wear, location.origin)
  }, [values, mode, locale, starts])

  const page = (
    // Our own page: a sandbox would only cut it from the editor.
    // oxlint-disable-next-line react/iframe-missing-sandbox
    <iframe
      ref={frame}
      src={phoneUrl(THEME_SCREEN)}
      title="An app with your theme"
      className={`block w-full border-0 ${phone ? 'h-[600px]' : 'h-full'}`}
    />
  )
  if (phone) return <PhoneFrame>{page}</PhoneFrame>
  return <div className="h-full overflow-hidden rounded-block border border-control">{page}</div>
}
