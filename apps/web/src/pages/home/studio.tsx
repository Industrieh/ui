import {
  AppBar,
  Box,
  Button,
  DateField,
  Figure,
  Icon,
  Segmented,
  Setting,
  Switch,
  Tabs,
} from '@industrieh/ui-react'
import type { ReactNode } from 'react'

import { ACCENT_CHOICES, type AccentChoice } from '../../site/accents'
import { href } from '../../site/route'
import { asOptions, LOCALES, THEMES, useSettings } from '../../site/settings'
import { SHIPPED, type ShippedTheme } from '../../theme/shipped'
import { Heading } from './heading'
import { ReleasePoints } from './release-points'

/** The theme, its side, the accent and the language to pick, next to an app that follows them. */
export function Studio() {
  const settings = useSettings()
  const { look, theme, accent, ownAccent, locale } = settings
  const { setLook, setTheme, setAccent, setLocale } = settings
  return (
    <section className="flex flex-col gap-8">
      <Heading title="Make it yours">
        A theme, dark or light, an accent, and the language of the reader. Pick here: the whole site
        follows, and so does this small app. To make a theme of your own, there is the{' '}
        <a href={href({ page: 'theme' })}>theme editor</a>.
      </Heading>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <Choice
            title="Theme"
            note="One file to import: the colors, the radii, the shadows and the background."
          >
            <div className="grid grid-cols-3 gap-3">
              {SHIPPED.map((choice) => (
                <LookCard
                  key={choice.id}
                  choice={choice}
                  selected={look === choice.id}
                  onSelect={() => setLook(choice.id)}
                />
              ))}
            </div>
          </Choice>
          <Choice
            title="Dark or light"
            note="Dark by default. Without a choice, an app follows the computer."
          >
            <div className="grid grid-cols-2 gap-3">
              {THEMES.map((choice) => (
                <ThemeCard
                  key={choice.id}
                  choice={choice}
                  selected={theme === choice.id}
                  onSelect={() => setTheme(choice.id)}
                />
              ))}
            </div>
          </Choice>
          <Choice
            title="Accent"
            note={
              ownAccent
                ? 'This theme has its own. The accents go with the default theme.'
                : 'One file to import. It changes the main button and what is chosen; green, amber and red never move.'
            }
          >
            <div className="grid grid-cols-2 gap-3">
              {ACCENT_CHOICES.map((choice) => (
                <AccentCard
                  key={choice.id}
                  choice={choice}
                  selected={!ownAccent && accent === choice.id}
                  disabled={ownAccent}
                  onSelect={() => setAccent(choice.id)}
                />
              ))}
            </div>
          </Choice>
          <Choice
            title="Language"
            note="The words written by the components, dates and numbers: 12,480 or 12 480."
          >
            <Segmented
              label="Language of the components"
              value={locale}
              onChange={setLocale}
              options={asOptions(LOCALES)}
            />
          </Choice>
        </div>
        <div className="min-w-0 lg:sticky lg:top-6 lg:self-start">
          <StudioApp />
        </div>
      </div>
    </section>
  )
}

function Choice({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="font-semibold">{title}</h3>
      {children}
      <p className="text-sm text-muted">{note}</p>
    </div>
  )
}

interface CardProps<Choice> {
  choice: Choice
  selected: boolean
  disabled?: boolean
  onSelect: () => void
}

/** A theme, on the side that the site shows. */
function LookCard({ choice, selected, onSelect }: CardProps<ShippedTheme>) {
  const { theme } = useSettings()
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className="ih-card flex flex-col gap-3"
    >
      <Miniature look={choice.id} theme={theme} />
      <span className="font-medium">{choice.label}</span>
    </button>
  )
}

/** The dark or the light side of the theme that the site wears. */
function ThemeCard({ choice, selected, onSelect }: CardProps<(typeof THEMES)[number]>) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className="ih-card flex flex-col gap-3"
    >
      <Miniature theme={choice.id} />
      <span className="flex items-center gap-2 font-medium">
        <Icon name={choice.icon} />
        {choice.label}
      </span>
    </button>
  )
}

/** A small page: background, a box, two lines of text and a button. */
function Miniature({ look, theme }: { look?: string; theme: string }) {
  return (
    <span
      data-look={look}
      data-theme={theme}
      aria-hidden
      className="flex flex-col gap-2 rounded-inner border border-line bg-ground bg-page p-2.5"
    >
      <span className="h-2 rounded-full bg-bar" />
      <span className="flex flex-col gap-1.5 rounded-[min(6px,var(--radius-block))] border border-line bg-block p-2.5">
        <span className="h-1.5 w-3/5 rounded-full bg-ink" />
        <span className="h-1.5 w-4/5 rounded-full bg-muted" />
        <span className="mt-1.5 flex gap-1.5">
          <span className="h-4 w-12 rounded-[min(4px,var(--radius-control))] bg-action" />
          <span className="h-4 w-8 rounded-[min(4px,var(--radius-control))] border border-button-line bg-button" />
        </span>
      </span>
    </span>
  )
}

function AccentCard({ choice, selected, disabled, onSelect }: CardProps<AccentChoice>) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onSelect}
      className="ih-card flex items-center gap-3 disabled:cursor-default disabled:*:opacity-50"
    >
      <span className="flex gap-1" aria-hidden>
        {/* The values of the accent, from the JSON files: they are data, not a style. */}
        {Object.entries(choice.colors).map(([theme, color]) => (
          <span
            key={theme}
            className="size-5 rounded-full border border-control"
            style={{ background: color }}
          />
        ))}
      </span>
      <span className="font-medium">{choice.label}</span>
    </button>
  )
}

/** What the choices change: the main button, what is chosen, words, numbers and dates. */
function StudioApp() {
  return (
    <div className="overflow-hidden rounded-block border border-line bg-ground">
      <AppBar
        name="atlas"
        homeHref="#/"
        nav={[
          { label: 'Overview', icon: 'overview', href: '#/', current: true },
          { label: 'Releases', icon: 'tag', href: '#/', count: 3 },
        ]}
      >
        <Button variant="primary" icon="plus">
          New release
        </Button>
      </AppBar>
      <div className="flex flex-col gap-4 p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Box title="Downloads" level={3}>
            <Figure value={12480} label="this week" trend="Up 8% on last week" />
          </Box>
          <Box title="Release 2.4" level={3}>
            <div className="flex flex-col gap-4">
              <DateField label="Release date" defaultValue="2026-12-27" />
              <ReleasePoints />
            </div>
          </Box>
        </div>
        <Tabs
          boxed
          label="Release"
          items={[
            { id: 'publish', label: 'Publishing', content: <Publishing /> },
            {
              id: 'notes',
              label: 'Notes',
              content: <p className="p-4 text-muted">Dialog stays centered on Tailwind 4.</p>,
            },
          ]}
        />
      </div>
    </div>
  )
}

function Publishing() {
  return (
    <>
      <Setting title="Publish release notes">
        <Switch bare defaultChecked>
          Publish release notes
        </Switch>
      </Setting>
      <Setting title="Channel">
        <Segmented
          label="Channel"
          options={[
            { value: 'beta', label: 'Beta' },
            { value: 'stable', label: 'Stable' },
          ]}
        />
      </Setting>
    </>
  )
}
