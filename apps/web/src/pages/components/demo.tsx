import { Tabs } from '@industrieh/ui-react'
import { CodeBlock } from '@industrieh/ui-react/docs'

import type { Example } from '../../entries'
import { Phone, type PhoneProps } from '../../site/phone'
import { phoneUrl } from '../../site/route'

interface DemoProps {
  /** For screen readers: what the example shows. */
  name: string
  example: Example
  /** In a phone, instead of in the page. */
  phone: boolean
  /** The height of the phone. */
  size?: PhoneProps['size']
}

/**
 * A link to a place of the example, `#install`, has already moved the reader there. Its address would
 * lead out of the page: here, the one of the site is after the `#`.
 */
const stayHere = (e: MouseEvent) => {
  const link = e.target instanceof Element && e.target.closest('a')
  if (link && /^#[^/]/.test(link.getAttribute('href') ?? '')) e.preventDefault()
}

const keepPage = (example: HTMLElement | null) => {
  example?.addEventListener('click', stayHere)
  return () => example?.removeEventListener('click', stayHere)
}

/** An example, live, then its code. */
export function Demo({ name, example, phone, size }: DemoProps) {
  const { Live, file, code } = example
  return (
    <Tabs
      label={`${name}, example`}
      items={[
        {
          id: 'preview',
          label: 'Preview',
          content: phone ? (
            <InPhone name={name} screen={example.name} size={size} />
          ) : (
            <div
              ref={keepPage}
              className="relative flex min-h-48 flex-col justify-center overflow-hidden rounded-block border border-line p-4 sm:p-8"
            >
              {/* A block, so that a lone button keeps its width. */}
              <div className="min-w-0">
                <Live />
              </div>
            </div>
          ),
        },
        { id: 'code', label: 'Code', content: <CodeBlock title={file} code={code} /> },
      ]}
    />
  )
}

/** An example in a phone, and a way to open it alone, on a real one. */
function InPhone({
  name,
  screen,
  size,
}: Pick<DemoProps, 'name' | 'size'> & Pick<PhoneProps, 'screen'>) {
  return (
    <div className="flex flex-col gap-4 rounded-block border border-line p-2 sm:p-6">
      <Phone screen={screen} label={`${name}, on a phone`} size={size} />
      <p className="text-center text-sm text-muted">
        <a className="underline" href={phoneUrl(screen)} target="_blank" rel="noreferrer">
          Open the screen alone, in a new tab
        </a>
      </p>
    </div>
  )
}
