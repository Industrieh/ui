import { Button, Select, Slider } from '@industrieh/ui-react'
import { type ReactNode, useEffect } from 'react'

import { readColor, wrongWith } from '../../theme/browser'
import { Look } from '../../theme/checks'
import { type Rgba, writeColor } from '../../theme/color'
import { pixels } from '../../theme/quick'
import { defaultOf, shortName, THEME, valueOf, type Values, writeSides } from '../../theme/values'
import { ValueField } from './inputs'
import type { ThemeState } from './use-theme'

const variablesOf = (title: string) => THEME.find((group) => group.title === title)?.variables ?? []

/** Ready-made values, by name. The theme can have another one, written by hand. */
type Ready = Record<string, string>

const NO_SHADOW = '0 0 #0000'

const SHADOWS: Record<string, Ready> = {
  '--shadow-block': {
    None: NO_SHADOW,
    Soft: '0 1px 2px rgb(0 0 0 / 0.06), 0 8px 24px rgb(0 0 0 / 0.08)',
    Deep: '0 2px 6px rgb(0 0 0 / 0.12), 0 18px 48px rgb(0 0 0 / 0.24)',
    Hard: '4px 4px 0 var(--color-control)',
  },
  '--shadow-above': {
    None: NO_SHADOW,
    Soft: '0 4px 16px rgb(0 0 0 / 0.14)',
    Deep: '0 6px 12px rgb(0 0 0 / 0.16), 0 24px 64px rgb(0 0 0 / 0.36)',
    Hard: '6px 6px 0 var(--color-control)',
  },
  '--shadow-drawer': {
    None: NO_SHADOW,
    Soft: '-4px 0 16px rgb(0 0 0 / 0.14)',
    Deep: '-12px 0 64px rgb(0 0 0 / 0.36)',
    Hard: '-6px 0 0 var(--color-control)',
  },
  '--shadow-action': {
    None: NO_SHADOW,
    Glow: '0 0 18px color-mix(in srgb, var(--color-action) 50%, transparent)',
  },
  '--shadow-current': {
    None: NO_SHADOW,
    Glow: 'inset 0 -20px 18px -18px color-mix(in srgb, var(--color-accent) 50%, transparent)',
  },
}

const TITLES: Ready = {
  None: NO_SHADOW,
  Glow: '0 0 26px color-mix(in srgb, var(--color-accent) 60%, transparent)',
}

const CHARTS: Ready = {
  Glow: '0 0 8px currentColor',
}

const FONTS: Record<string, Ready> = {
  '--font-sans': {
    System: 'system-ui, sans-serif',
    Rounded: 'ui-rounded, "SF Pro Rounded", "Hiragino Maru Gothic ProN", Quicksand, sans-serif',
    Serif: 'ui-serif, "Iowan Old Style", Charter, Georgia, serif',
    Mono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  },
  '--font-mono': {
    Consolas: 'Consolas, Menlo, monospace',
    Courier: '"Courier New", Courier, monospace',
  },
}

/** Lights in the colors of the theme, weak enough for the texts laid on them. */
function lights(values: Values): Ready {
  const look = new Look(values, readColor)
  const black: Rgba = { red: 0, green: 0, blue: 0, alpha: 1 }
  const glow = (alpha: number) => {
    const at = (theme: 'light' | 'dark') =>
      writeColor({ ...(look.color('accent', theme) ?? black), alpha })
    return writeSides({ light: at('light'), dark: at('dark') })
  }
  return {
    'From the top': `radial-gradient(80% 50% at 50% 0%, ${glow(0.1)}, transparent 100%)`,
    'Two corners': `radial-gradient(60% 60% at 0% 0%, ${glow(0.1)}, transparent 100%), radial-gradient(60% 60% at 100% 100%, ${glow(0.08)}, transparent 100%)`,
    'Down the page': `linear-gradient(180deg, transparent, ${glow(0.1)})`,
  }
}

const MOST_ROUND = 32
const MOST_BLUR = 40
/** Below, a bar is hard to see. */
const LEAST_SOLID = 50

/** `open`: the variable to show first, by name. */
export function ShapesTab({ theme, open }: { theme: ThemeState; open: string | null }) {
  const { values, setOne } = theme
  useEffect(() => {
    if (open)
      document.querySelector(`[data-variable="${open}"]`)?.scrollIntoView({ block: 'center' })
  }, [open])
  const blur = pixels(valueOf(values, '--blur-above')) ?? 0
  return (
    <div className="flex flex-col gap-8 p-4">
      <Group title="Radii">
        {variablesOf('Radii').map(({ name, usage }) => (
          <Shape key={name} theme={theme} name={name} usage={usage}>
            <Slider
              label={shortName(name).replace('radius-', '')}
              unit="px"
              max={MOST_ROUND}
              value={pixels(valueOf(values, name)) ?? 0}
              onChange={(value) => setOne(name, `${value}px`)}
            />
          </Shape>
        ))}
      </Group>
      <Group title="Shadows">
        {variablesOf('Shadows').map(({ name, usage }) => (
          <Written key={name} theme={theme} name={name} usage={usage} ready={SHADOWS[name] ?? {}} />
        ))}
      </Group>
      <Group title="Effects">
        <Written
          theme={theme}
          name="--text-shadow-title"
          usage="Around the title of a page and a figure: a light."
          ready={TITLES}
        />
        <Written
          theme={theme}
          name="--background-image-page"
          usage="Over the ground, behind everything."
          ready={lights(values)}
        />
        <Shape
          theme={theme}
          name="--blur-above"
          usage="Blurs the page behind menus, dialogs and drawers. It only shows once above, dialog or toast lets the page through: lower their opacity in Colors."
        >
          <Slider
            label="blur-above"
            unit="px"
            max={MOST_BLUR}
            value={blur}
            onChange={(value) => setOne('--blur-above', value === 0 ? '' : `${value}px`)}
          />
        </Shape>
        <Written
          theme={theme}
          name="--drop-shadow-chart"
          usage="Around the lines of a chart and the bar that is read: a light."
          ready={CHARTS}
        />
        <Shape
          theme={theme}
          name="--opacity-chart"
          usage="How solid the bars and the parts of a chart are."
        >
          <Slider
            label="opacity-chart"
            unit="%"
            min={LEAST_SOLID}
            value={Number.parseFloat(valueOf(values, '--opacity-chart')) || 100}
            onChange={(value) => setOne('--opacity-chart', value === 100 ? '' : `${value}%`)}
          />
        </Shape>
      </Group>
      <Group title="Fonts">
        {variablesOf('Fonts').map(({ name, usage }) => (
          <Written key={name} theme={theme} name={name} usage={usage} ready={FONTS[name] ?? {}} />
        ))}
        <p className="text-sm text-muted">
          A font that is not on the computer of the reader comes with your app: the file only names
          it.
        </p>
      </Group>
    </div>
  )
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-5">
      <h2 className="font-semibold">{title}</h2>
      {children}
    </section>
  )
}

interface ShapeProps {
  theme: ThemeState
  name: string
  usage: string
}

/** A setting, what it is for, and the way back. */
function Shape({ theme, name, usage, children }: ShapeProps & { children: ReactNode }) {
  return (
    <div data-variable={name} className="flex flex-col gap-1.5">
      {children}
      <p className="text-sm text-muted">{usage}</p>
      {theme.values[name] !== undefined && (
        <Button
          size="small"
          icon="undo"
          className="self-start"
          label={`Back to the default ${shortName(name)}`}
          onClick={() => theme.setOne(name, '')}
        >
          Back to the default
        </Button>
      )}
    </div>
  )
}

const BY_HAND = 'Written by hand'

/** A value to pick in a list, or to write. */
function Written({ theme, name, usage, ready }: ShapeProps & { ready: Ready }) {
  const { values, setOne } = theme
  const value = valueOf(values, name)
  const usual = defaultOf(name)
  // The default first. One of the ready-made values can be the same.
  const choices = [
    ['Default', usual] as const,
    ...Object.entries(ready).filter(([, text]) => text !== usual),
  ]
  const chosen = choices.find(([, text]) => text === value)?.[0] ?? BY_HAND
  return (
    <Shape theme={theme} name={name} usage={usage}>
      <Select
        label={shortName(name)}
        value={chosen}
        onChange={(label) => {
          const next = choices.find(([one]) => one === label)
          if (next) setOne(name, next[1])
        }}
        options={[
          ...choices.map(([label]) => label),
          ...(chosen === BY_HAND ? [{ value: BY_HAND, label: BY_HAND, disabled: true }] : []),
        ]}
      />
      <ValueField
        label={`Value of ${shortName(name)}`}
        hideLabel
        value={value}
        check={(text) => wrongWith(values, name, text)}
        onChange={(text) => setOne(name, text)}
      />
    </Shape>
  )
}
