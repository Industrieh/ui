import { AppBar, Page, Segmented, Select, SideNav, UiProvider } from '@industrieh/ui-react'
import { useEffect, useState } from 'react'

import { groups } from './examples'

// Not how an app imports its accent: the gallery switches it on the fly.
import violet from '@industrieh/ui-styles/accents/violet.css?inline'

const first = groups[0]!.id

export function App() {
  const [theme, setTheme] = useState('dark')
  const [accent, setAccent] = useState('bone')
  const [locale, setLocale] = useState('en-GB')
  const [page, setPage] = useState(() => location.hash.slice(1) || first)
  const group = groups.find((g) => g.id === page) ?? groups[0]!

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const controls = (
    <>
      <Segmented
        label="Accent"
        value={accent}
        onChange={setAccent}
        options={[
          { value: 'bone', label: 'Bone' },
          { value: 'violet', label: 'Violet' },
        ]}
      />
      <Segmented
        label="Theme"
        value={theme}
        onChange={setTheme}
        options={[
          { value: 'dark', label: 'Dark' },
          { value: 'light', label: 'Light' },
        ]}
      />
      <Segmented
        label="Language"
        value={locale}
        onChange={setLocale}
        options={[
          { value: 'en-GB', label: 'EN' },
          { value: 'fr-FR', label: 'FR' },
        ]}
      />
    </>
  )

  const open = (id: string) => {
    location.hash = id
    setPage(id)
  }

  return (
    <UiProvider locale={locale}>
      {accent === 'violet' && <style>{violet}</style>}
      <AppBar name="ui">
        <div className="hidden gap-2 md:flex">{controls}</div>
      </AppBar>
      <Page title={group.title}>
        <div className="grid gap-6 md:grid-cols-[200px_minmax(0,1fr)]">
          <div className="flex flex-col gap-3 md:hidden">
            <div className="flex flex-wrap gap-2">{controls}</div>
            <Select
              label="Family"
              hideLabel
              value={group.id}
              onChange={open}
              options={groups.map((g) => ({ value: g.id, label: g.title }))}
            />
          </div>
          <div className="hidden md:block">
            <SideNav
              label="Families"
              value={group.id}
              onSelect={open}
              groups={[{ items: groups.map((g) => ({ id: g.id, label: g.title })) }]}
            />
          </div>
          <div className="flex min-w-0 flex-col gap-8">
            {group.examples.map(({ name, use, Demo }) => (
              <section key={name} className="flex flex-col gap-3">
                <div>
                  <h2 className="text-base font-semibold">{name}</h2>
                  <p className="max-w-[70ch] text-muted">{use}</p>
                </div>
                <Demo />
              </section>
            ))}
          </div>
        </div>
      </Page>
    </UiProvider>
  )
}
