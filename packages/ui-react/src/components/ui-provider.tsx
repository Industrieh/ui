import * as React from 'react'
import { I18nProvider, RouterProvider } from 'react-aria-components'

export interface UiProviderProps {
  /** Langue des composants et format des dates : « fr-FR », « en-GB ». Par défaut, celle du navigateur. */
  locale?: string
  /** Navigation de l'app (React Router, Next.js), pour les liens des menus. */
  navigate?: (path: string) => void
  children: React.ReactNode
}

/** Autour de l'app, une seule fois. Utile dès que la langue est choisie par l'app. */
export function UiProvider({ locale, navigate, children }: UiProviderProps): React.JSX.Element {
  const inner = navigate ? (
    <RouterProvider navigate={navigate}>{children}</RouterProvider>
  ) : (
    children
  )
  return locale ? <I18nProvider locale={locale}>{inner}</I18nProvider> : <>{inner}</>
}
