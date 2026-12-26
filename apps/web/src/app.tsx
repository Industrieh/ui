import {
  AppBar,
  Button,
  Menu,
  type MenuItem,
  Page,
  Segmented,
  Select,
  UiProvider,
} from '@industrieh/ui-react'

import { entries } from './entries'
import { Components } from './pages/components'
import { Foundations } from './pages/foundations'
import { Home } from './pages/home'
import { Start } from './pages/start'
import { ThemeEditor } from './pages/theme'
import { AccentStyle } from './site/accent-style'
import { ACCENT_CHOICES } from './site/accents'
import { npm, REPO } from './site/links'
import { usePage, useRoute } from './site/navigation'
import { href, type Route } from './site/route'
import { asOptions, LOCALES, SettingsProvider, THEMES, useSettings } from './site/settings'

/** The pages of the bar, in order. */
const PAGES: Record<Route['page'], string> = {
  home: 'Overview',
  start: 'Get started',
  foundations: 'Foundations',
  components: 'Components',
  theme: 'Theme editor',
}

const ELSEWHERE = {
  GitHub: REPO,
  'ui-react on npm': npm('@industrieh/ui-react'),
  'ui-styles on npm': npm('@industrieh/ui-styles'),
}

/** The name of the browser tab: what is on the page first, the site second. */
function titleOf(route: Route): string {
  if (route.page === 'home') return 'Industrieh UI'
  const component =
    route.page === 'components' ? entries.find((entry) => entry.id === route.id) : undefined
  return `${component?.name ?? PAGES[route.page]} - Industrieh UI`
}

export function App() {
  return (
    <SettingsProvider>
      <Site />
    </SettingsProvider>
  )
}

function Site() {
  const route = useRoute()
  const { locale } = useSettings()
  usePage(route, titleOf(route))

  return (
    <UiProvider locale={locale}>
      <AccentStyle />
      <AppBar
        name="ui"
        homeHref={href({ page: 'home' })}
        nav={(Object.keys(PAGES) as Route['page'][]).map((page) => ({
          label: PAGES[page],
          href: href({ page }),
          current: page === route.page,
        }))}
      >
        <div className="hidden items-center gap-2 lg:flex">
          <SettingsBar />
          <Button href={REPO} icon="external">
            GitHub
          </Button>
        </div>
        <div className="lg:hidden">
          <SettingsMenu />
        </div>
      </AppBar>
      {/* The editor shows an app next to its settings: it takes all the room there is. */}
      <Page title="" wide={route.page === 'theme'}>
        {route.page === 'home' && <Home />}
        {route.page === 'start' && <Start section={route.section} />}
        {route.page === 'foundations' && <Foundations section={route.section} />}
        {route.page === 'components' && <Components id={route.id} section={route.section} />}
        {route.page === 'theme' && <ThemeEditor shared={route.shared} />}
      </Page>
      <footer className="border-t border-line">
        <div
          className={`mx-auto flex ${route.page === 'theme' ? 'max-w-[1800px]' : 'max-w-(--ih-page-width)'} flex-wrap items-center justify-between gap-x-6 gap-y-2 px-3 py-6 text-sm text-muted md:px-6`}
        >
          <p>MIT license, except the logo: the visor skull belongs to Industrieh.</p>
          <nav aria-label="Elsewhere" className="flex flex-wrap gap-x-5">
            {Object.entries(ELSEWHERE).map(([label, address]) => (
              <a key={label} className="py-1 underline hover:text-ink" href={address}>
                {label}
              </a>
            ))}
          </nav>
        </div>
      </footer>
    </UiProvider>
  )
}

/** The settings of the site, side by side in the bar. */
function SettingsBar() {
  const { theme, accent, locale, setTheme, setAccent, setLocale } = useSettings()
  return (
    <>
      {/* More than four accents: a list, not a Segmented. */}
      <Select
        label="Accent"
        hideLabel
        className="w-32"
        value={accent}
        onChange={setAccent}
        options={asOptions(ACCENT_CHOICES)}
      />
      <Segmented label="Theme" value={theme} onChange={setTheme} options={asOptions(THEMES)} />
      <Segmented
        label="Language of the components"
        value={locale}
        onChange={setLocale}
        options={LOCALES.map(({ id, short }) => ({ value: id, label: short }))}
      />
    </>
  )
}

/** The same settings where the bar has no room for them: the choices that are not the current ones. */
function SettingsMenu() {
  const { theme, accent, locale, setTheme, setAccent, setLocale } = useSettings()
  const items: (MenuItem | 'separator')[] = [
    ...THEMES.filter(({ id }) => id !== theme).map(({ id, label, icon }) => ({
      label: `${label} theme`,
      icon,
      onSelect: () => setTheme(id),
    })),
    ...ACCENT_CHOICES.filter(({ id }) => id !== accent).map(({ id, label }) => ({
      label: `${label} accent`,
      icon: 'circle' as const,
      onSelect: () => setAccent(id),
    })),
    ...LOCALES.filter(({ id }) => id !== locale).map(({ id, label }) => ({
      label: `Components in ${label}`,
      icon: 'keyboard' as const,
      onSelect: () => setLocale(id),
    })),
    'separator',
    { label: 'GitHub', icon: 'external', href: REPO },
  ]
  return <Menu label="Display" icon="settings" items={items} />
}
