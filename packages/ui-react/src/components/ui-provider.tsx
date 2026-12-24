import * as React from 'react'
import { I18nProvider, RouterProvider } from 'react-aria-components'

export interface UiProviderProps {
  /** Language of the components and format of dates and numbers: `en-GB`, `fr-FR`. Defaults to the browser's. */
  locale?: string
  /** The app's navigation (React Router, Next.js), for links in menus. */
  navigate?: (path: string) => void
  /** The whole app. */
  children: React.ReactNode
}

/** Around the app, once. Needed as soon as the app chooses the language. */
export function UiProvider({ locale, navigate, children }: UiProviderProps): React.JSX.Element {
  const inner = navigate ? (
    <RouterProvider navigate={navigate}>{children}</RouterProvider>
  ) : (
    children
  )
  return locale ? <I18nProvider locale={locale}>{inner}</I18nProvider> : <>{inner}</>
}
