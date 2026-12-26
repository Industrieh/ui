import * as React from 'react'
import { I18nProvider, RouterProvider, useLocale } from 'react-aria-components'

import { NavigateContext, routeOf } from '../lib/navigate'

export interface UiProviderProps {
  /** Language of the components and format of dates and numbers: `en-GB`, `fr-FR`. Defaults to the browser's. */
  locale?: string
  /**
   * The navigation of the app, when it has a client router (React Router, Next.js): the links of the
   * components, and `Link`, then change the page without loading it again.
   */
  navigate?: (path: string) => void
  /** The whole app. */
  children: React.ReactNode
}

/** Around the app, once. Needed as soon as the app chooses the language. */
export function UiProvider({ locale, navigate, children }: UiProviderProps): React.JSX.Element {
  const browser = useLocale()
  return (
    // Always with a language. When it goes from none to one, React Aria starts everything inside
    // again: an app that learns it a moment later would lose its state. `navigate` would do the same,
    // but it comes from the router of the app: it is there from the start.
    <I18nProvider locale={locale || browser.locale}>
      {navigate ? (
        // The first one is for the links of a Menu, which React Aria draws.
        <RouterProvider navigate={(href) => followFromMenu(href, navigate)}>
          <NavigateContext value={navigate}>{children}</NavigateContext>
        </RouterProvider>
      ) : (
        children
      )}
    </I18nProvider>
  )
}

/** React Aria has already kept the browser from following the link. */
const followFromMenu = (href: string, navigate: (path: string) => void) => {
  const route = routeOf(href)
  if (route) navigate(route)
  else location.assign(href)
}
