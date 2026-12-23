import { AppBar, Button, Menu, Page, Segmented, Select, UiProvider } from '@industrieh/ui-react'

import { Components } from './pages/components'
import { Foundations } from './pages/foundations'
import { Home } from './pages/home'
import { Start } from './pages/start'
import { ACCENT_CHOICES } from './site/accents'
import { npm, REPO } from './site/links'
import { href, type Route, useRoute } from './site/route'
import { SettingsProvider, useSettings } from './site/settings'

const PAGES: { label: string; route: Route }[] = [
  { label: 'Overview', route: { page: 'home' } },
  { label: 'Get started', route: { page: 'start' } },
  { label: 'Foundations', route: { page: 'foundations' } },
  { label: 'Components', route: { page: 'components' } },
]

export function App() {
  return (
    <SettingsProvider>
      <Shell />
    </SettingsProvider>
  )
}

function Shell() {
  const route = useRoute()
  const { theme, accent, locale, setTheme, setAccent, setLocale } = useSettings()
  const css = ACCENT_CHOICES.find((c) => c.id === accent)?.css

  return (
    <UiProvider locale={locale}>
      {/* Not how an app imports its accent: the site switches it on the fly. */}
      {css && <style>{css}</style>}
      <AppBar
        name="ui"
        homeHref="#/"
        nav={PAGES.map(({ label, route: to }) => ({
          label,
          href: href(to),
          current: to.page === route.page,
        }))}
      >
        <div className="hidden items-center gap-2 lg:flex">
          {/* More than four accents: a list, not a Segmented. */}
          <Select
            label="Accent"
            hideLabel
            className="w-32"
            value={accent}
            onChange={setAccent}
            options={ACCENT_CHOICES.map((c) => ({ value: c.id, label: c.label }))}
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
            label="Language of the components"
            value={locale}
            onChange={setLocale}
            options={[
              { value: 'en-GB', label: 'EN' },
              { value: 'fr-FR', label: 'FR' },
            ]}
          />
          <Button href={REPO} icon="external">
            GitHub
          </Button>
        </div>
        <div className="lg:hidden">
          <Menu
            label="Display"
            icon="settings"
            items={[
              {
                label: theme === 'dark' ? 'Light theme' : 'Dark theme',
                icon: theme === 'dark' ? 'sun' : 'moon',
                onSelect: () => setTheme(theme === 'dark' ? 'light' : 'dark'),
              },
              ...ACCENT_CHOICES.filter((c) => c.id !== accent).map((c) => ({
                label: `${c.label} accent`,
                icon: 'circle' as const,
                onSelect: () => setAccent(c.id),
              })),
              {
                label: locale === 'en-GB' ? 'Components in French' : 'Components in English',
                icon: 'keyboard',
                onSelect: () => setLocale(locale === 'en-GB' ? 'fr-FR' : 'en-GB'),
              },
              'separator',
              { label: 'GitHub', icon: 'external', href: REPO },
            ]}
          />
        </div>
      </AppBar>
      <Page title="">
        {route.page === 'home' && <Home />}
        {route.page === 'start' && <Start />}
        {route.page === 'foundations' && <Foundations />}
        {route.page === 'components' && <Components id={route.id} section={route.section} />}
      </Page>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-(--ih-page-width) flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-6 text-sm text-muted">
          <p>MIT license, except the logo: the visor skull belongs to Industrieh.</p>
          <nav aria-label="Elsewhere" className="flex flex-wrap gap-x-5 gap-y-1">
            <a className="hover:text-ink" href={REPO}>
              GitHub
            </a>
            <a className="hover:text-ink" href={npm('@industrieh/ui-react')}>
              ui-react on npm
            </a>
            <a className="hover:text-ink" href={npm('@industrieh/ui-styles')}>
              ui-styles on npm
            </a>
          </nav>
        </div>
      </footer>
    </UiProvider>
  )
}
