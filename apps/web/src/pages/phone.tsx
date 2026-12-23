import { UiProvider } from '@industrieh/ui-react'
import { useEffect } from 'react'

import { entries, findExample } from '../catalog'
import { AccentStyle } from '../site/accent-style'
import { PhoneApp } from '../site/phone-app'
import { SettingsProvider, useSettings } from '../site/settings'

/** What runs inside a phone of the site: one example, and nothing around it. */
export function PhoneScreen({ screen }: { screen: string }) {
  return (
    <SettingsProvider>
      <Screen screen={screen} />
    </SettingsProvider>
  )
}

function Screen({ screen }: { screen: string }) {
  const { locale } = useSettings()

  // A link leads to the site, around the phone, and another site to a new tab.
  useEffect(() => {
    const follow = (e: MouseEvent) => {
      const link = (e.target as Element).closest<HTMLAnchorElement>('a[href]')
      if (!link || e.defaultPrevented) return
      e.preventDefault()
      const to = link.getAttribute('href')!
      // `#` alone is the link of a demo: it leads nowhere.
      if (to === '#') return
      if (!to.startsWith('#')) open(link.href, '_blank', 'noopener')
      else if (parent === window) location.assign(location.pathname + to)
      else parent.location.hash = to
    }
    document.addEventListener('click', follow)
    return () => document.removeEventListener('click', follow)
  }, [])

  return (
    <UiProvider locale={locale}>
      <AccentStyle />
      {/* A phone shows no scrollbar. */}
      <style>{'*{scrollbar-width:none}'}</style>
      {screen === 'app' ? <PhoneApp /> : <Alone name={screen} />}
    </UiProvider>
  )
}

function Alone({ name }: { name: string }) {
  const example = findExample(name)
  if (!example) return <p className="p-4 text-muted">No example is called {name}.</p>
  const { Live } = example
  // A bar or a page touches the edges of the screen, a button does not.
  const edges = entries.find((e) => e.id === name.split('.')[0])?.edges
  return edges ? (
    <Live />
  ) : (
    // Above the middle: a list or a calendar opens below its field.
    <div className="grid min-h-screen grid-cols-1 grid-rows-[1fr_auto_3fr] px-4 py-6">
      <div className="row-start-2 min-w-0">
        <Live />
      </div>
    </div>
  )
}
