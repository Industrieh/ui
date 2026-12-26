import { AppBar, Button, Footer, Page, UiProvider } from '@industrieh/ui-react'

import { entries } from './entries'
import { Components } from './pages/components'
import { Foundations } from './pages/foundations'
import { Home } from './pages/home'
import { Start } from './pages/start'
import { ThemeEditor } from './pages/theme'
import { AccentStyle } from './site/accent-style'
import { npm, REPO } from './site/links'
import { usePage, useRoute } from './site/navigation'
import { href, type Route } from './site/route'
import { SettingsProvider, useSettings } from './site/settings'
import { SettingsBar, SettingsPanel } from './site/settings-bar'

/** The pages of the bar, in order. */
const PAGES: Record<Route['page'], string> = {
  home: 'Overview',
  start: 'Get started',
  foundations: 'Foundations',
  components: 'Components',
  theme: 'Theme editor',
}

const ELSEWHERE = [
  { label: 'GitHub', href: REPO },
  { label: 'ui-react on npm', href: npm('@industrieh/ui-react') },
  { label: 'ui-styles on npm', href: npm('@industrieh/ui-styles') },
]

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
      {/* As tall as the window: under a short page, the footer goes to the bottom. */}
      <div className="flex min-h-dvh flex-col">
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
            <SettingsPanel />
          </div>
        </AppBar>
        <Page title="">
          {route.page === 'home' && <Home />}
          {route.page === 'start' && <Start section={route.section} />}
          {route.page === 'foundations' && <Foundations section={route.section} />}
          {route.page === 'components' && <Components id={route.id} section={route.section} />}
          {route.page === 'theme' && <ThemeEditor shared={route.shared} />}
        </Page>
        <Footer links={ELSEWHERE}>
          MIT license, except the logo: the visor skull belongs to Industrieh.
        </Footer>
      </div>
    </UiProvider>
  )
}
