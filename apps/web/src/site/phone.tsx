import type { ReactNode } from 'react'

import { phoneUrl } from './route'

export interface PhoneProps {
  /** What it shows: the name of an example (`button.busy`), or `app` for the demo app. */
  screen: string
  /** For screen readers: what is in the phone. */
  label: string
  /** The height of the screen, 390px wide. */
  size?: 'tall' | 'short'
}

/**
 * A phone, with a component running in it. The screen is a page of its own, 390px wide: the
 * rules for phones apply, and what opens above the page stays in the phone.
 */
export function Phone({ screen, label, size = 'tall' }: PhoneProps) {
  return (
    <PhoneFrame>
      {/* Our own page: a sandbox would only cut it from the settings of the site. */}
      {/* oxlint-disable-next-line react/iframe-missing-sandbox */}
      <iframe
        // A new address in the same frame would add a step to the Back button.
        key={screen}
        src={phoneUrl(screen)}
        title={label}
        loading="lazy"
        className={`block w-full border-0 ${size === 'tall' ? 'h-[600px]' : 'h-[460px]'}`}
      />
    </PhoneFrame>
  )
}

/** What is around the screen of a phone. */
export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-[410px] rounded-[52px] border border-control bg-bar p-2">
      <div className="overflow-hidden rounded-[43px] border border-line bg-ground">
        {/* What the system of the phone draws. */}
        <div
          aria-hidden
          className="grid h-11 grid-cols-3 items-center border-b border-line bg-bar px-7 text-sm font-semibold"
        >
          <span>9:41</span>
          <span className="h-5 w-20 justify-self-center rounded-full border border-line bg-ground" />
          <span className="flex h-3 w-6 rounded-[4px] border border-control p-px justify-self-end">
            <span className="w-3/4 rounded-[2px] bg-ink" />
          </span>
        </div>
        {children}
        <div aria-hidden className="flex h-7 items-center justify-center bg-ground">
          <span className="h-1 w-32 rounded-full bg-control" />
        </div>
      </div>
    </div>
  )
}
