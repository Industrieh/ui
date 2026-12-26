import { Box, Button, Icon, type IconName, icons } from '@industrieh/ui-react'
import { CodeBlock } from '@industrieh/ui-react/docs'
import tokens from '@industrieh/ui-styles/tokens.json'
import type { ReactNode } from 'react'

import { source } from '../site/links'
import { useSection } from '../site/navigation'
import { FOUNDATIONS } from '../site/pages'
import { Part } from '../site/part'
import { rich } from '../site/rich'
import { href } from '../site/route'

import themeFile from '@industrieh/ui-styles/theme.css?raw'

interface Token {
  name: string
  value: string
  usage: string
}

/** The families of colors that stand apart, and how the names of their colors start. */
const FAMILIES = [
  { title: 'States', starts: ['ok', 'warn', 'danger'] },
  { title: 'Identity', starts: ['identity'] },
  { title: 'Code', starts: ['code'] },
  { title: 'Logo', starts: ['logo'] },
]
const OTHERS = 'Surfaces and text'

/** The family of `ok-line` is the one of `ok`. */
const familyOf = (color: string) =>
  FAMILIES.find(({ starts }) =>
    starts.some((start) => color === start || color.startsWith(`${start}-`)),
  )?.title ?? OTHERS

const COLORS = [OTHERS, ...FAMILIES.map(({ title }) => title)].map((title) => ({
  title,
  colors: tokens.color.tokens.filter((color) => familyOf(color.name) === title),
}))

/** What every component shares. The rest is on the page of each one. */
const ACCESSIBILITY: [name: string, what: string][] = [
  [
    'Contrast',
    'Text reaches 4.5:1, the outline of a control and a mark 3:1, in both themes and with every accent. More when the computer asks for more contrast.',
  ],
  ['Color', 'Never alone: a word or an icon says the same thing.'],
  [
    'Keyboard',
    'Everything works without a mouse, with a ring around what has the focus. The first Tab of a page offers to skip its bar.',
  ],
  [
    'Pointer',
    'A target is at least 24px, and 44px on a touch screen. What can be dragged can also be moved from a menu.',
  ],
  ['Zoom', 'At 400%, which leaves 320px, a page fits in one column and nothing is cut.'],
  ['Motion', 'Short, and after an action. It stops when the computer asks for less of it.'],
  ['System colors', 'In a high contrast theme of Windows, what is chosen or on still shows.'],
  [
    'Screen readers',
    'Each component comes with its role and its state. A toast, an error, a card that moved are read out loud.',
  ],
  [
    'Left to the app',
    'The `lang` and the title of the page, a single `<h1>`, a `label` on every button without text, and a setting to turn off the keys pressed alone.',
  ],
]

/** Colors, text, radii, spaces, sizes and icons, read in the tokens. */
export function Foundations({ section }: { section?: string }) {
  useSection(section)
  return (
    <div className="flex flex-col gap-12">
      <div className="flex max-w-[70ch] flex-col gap-2">
        <h1>Foundations</h1>
        <p className="text-muted">
          Every value below comes from{' '}
          <a href={source('packages/ui-styles/tokens.json')}>tokens.json</a>
          {rich(
            ', the only source of colors, sizes, radii and shadows. In CSS, all but the texts are variables: `var(--ih-block)`. With Tailwind, what a theme can change is a class: `bg-block`, `rounded-control`, `shadow-above`.',
          )}
        </p>
      </div>

      <Part
        id="color"
        title={FOUNDATIONS.color}
        intro="Color signals, it does not decorate: green says it is done, amber that it needs a look, red that it is broken. The swatches follow the theme and the accent chosen at the top; the values are those of the default theme, in bone."
      >
        <Colors />
      </Part>

      <Part
        id="text"
        title={FOUNDATIONS.text}
        intro="Barlow everywhere, in three weights: 400 for reading, 500 for buttons and labels, 600 for titles. Sentence case, no spaced-out capitals."
      >
        <TextStyles />
      </Part>

      <Part
        id="radius"
        title={FOUNDATIONS.radius}
        intro="The smaller the item, the smaller the radius."
      >
        <Measures list={tokens.radius.tokens} kind="radius" />
      </Part>

      <Part
        id="shadow"
        title={FOUNDATIONS.shadow}
        intro="Only what opens above the page has a shadow. The others are there for a theme: here, they do nothing."
      >
        <Measures list={[...tokens.shadow.tokens, ...tokens.effect.tokens]} />
      </Part>

      <Part id="space" title={FOUNDATIONS.space} intro="16px between two boxes and inside a box.">
        <Measures list={tokens.spacing.tokens} kind="space" />
      </Part>

      <Part
        id="sizes"
        title={FOUNDATIONS.sizes}
        intro="Controls are 36px high on a computer and 44px on a phone. Motion is short, and only answers an action."
      >
        <Measures list={[...tokens.sizes.tokens, ...tokens.durations.tokens]} />
      </Part>

      <Part
        id="icons"
        title={FOUNDATIONS.icons}
        intro="A 16px grid, with a 1.5 stroke. The solid shapes tell the kind of an object, never its state."
      >
        <Icons />
      </Part>

      <Part
        id="accessibility"
        title={FOUNDATIONS.accessibility}
        intro="The components follow WCAG 2.2, level AA. What each one does for the keyboard and for screen readers is on its page."
      >
        <Accessibility />
      </Part>

      <Part
        id="theme"
        title={FOUNDATIONS.theme}
        intro="Everything a theme can change, with the values of this page. Copy it in the `theme.css` of your app, change what you want and import it after the styles. The spaces, the sizes and the motion are not in it: they are the same in every theme."
      >
        <p>
          <Button href={href({ page: 'theme' })} icon="edit">
            Change it in the theme editor
          </Button>
        </p>
        <CodeBlock title="theme.css" code={themeFile} />
      </Part>
    </div>
  )
}

/** Rows separated by a thin line, in a box without padding. */
function Rows({ children }: { children: ReactNode }) {
  return (
    <ul role="list" className="divide-y divide-line">
      {children}
    </ul>
  )
}

function Swatch({ name }: { name: string }) {
  return (
    <span
      className="block size-9 flex-none rounded-inner border border-control"
      style={{ background: `var(--ih-${name})` }}
    />
  )
}

function Hex({ theme, value }: { theme: string; value: string }) {
  return (
    <span className="text-sm text-muted tabular-nums">
      {theme} <span className="font-mono text-ink">{value}</span>
    </span>
  )
}

/** What a measure looks like: a radius on a square, a space as a bar. */
function Sample({ kind, value }: { kind?: 'radius' | 'space'; value: string }) {
  if (kind === 'radius')
    return (
      <span
        className="block size-12 border border-control bg-head"
        style={{ borderRadius: value }}
      />
    )
  if (kind === 'space')
    return <span className="block h-3 rounded-[2px] bg-accent" style={{ width: value }} />
  return null
}

function Measures({ list, kind }: { list: Token[]; kind?: 'radius' | 'space' }) {
  return (
    <Box flush>
      <Rows>
        {list.map(({ name, value, usage }) => (
          <li
            key={name}
            className={
              kind
                ? 'grid grid-cols-[64px_minmax(0,1fr)] items-center gap-x-4 gap-y-1 px-4 py-3 sm:grid-cols-[96px_240px_minmax(0,1fr)]'
                : 'grid items-center gap-x-4 gap-y-1 px-4 py-3 sm:grid-cols-[256px_minmax(0,1fr)]'
            }
          >
            {kind && (
              <span
                className={`flex items-center ${kind === 'radius' ? 'row-span-2 sm:row-span-1' : ''}`}
              >
                <Sample kind={kind} value={value} />
              </span>
            )}
            <span>
              <span className="font-mono text-sm">{name}</span>{' '}
              <span className="text-sm text-muted tabular-nums">{value}</span>
            </span>
            <span className={kind ? 'col-start-2 text-muted sm:col-start-3' : 'text-muted'}>
              {usage}
            </span>
          </li>
        ))}
      </Rows>
    </Box>
  )
}

/** A name with its value and what it is for, in one row per color. */
function Colors() {
  return (
    <div className="flex flex-col gap-6">
      {COLORS.map(({ title, colors }) => (
        <Box key={title} title={title} level={3} count={colors.length} flush>
          <Rows>
            {colors.map(({ name, value, usage }) => (
              <li
                key={name}
                className="grid grid-cols-[36px_minmax(0,1fr)] items-center gap-x-4 gap-y-1 px-4 py-3 md:grid-cols-[36px_160px_220px_minmax(0,1fr)]"
              >
                <span className="row-span-3 self-start md:row-span-1">
                  <Swatch name={name} />
                </span>
                <span className="font-mono text-sm">{name}</span>
                <span className="col-start-2 flex gap-4 md:col-start-auto">
                  <Hex theme="Dark" value={value.dark} />
                  <Hex theme="Light" value={value.light} />
                </span>
                <span className="col-start-2 text-muted md:col-start-auto">{usage}</span>
              </li>
            ))}
          </Rows>
        </Box>
      ))}
    </div>
  )
}

/** A sample of each style of text, next to its measures. */
function TextStyles() {
  const styles = tokens.type.groups.flatMap((group) => group.styles)
  return (
    <Box flush>
      <Rows>
        {styles.map(({ name, fontSize, lineHeight, fontWeight, sample, usage }) => (
          <li
            key={name}
            className="grid gap-x-6 gap-y-1 px-4 py-4 md:grid-cols-[200px_minmax(0,1fr)] md:items-baseline"
          >
            <span className="flex flex-col">
              <span className="font-mono text-sm">{name}</span>
              <span className="text-sm text-muted tabular-nums">
                {fontSize} / {lineHeight}, {fontWeight}
              </span>
            </span>
            <span className="flex min-w-0 flex-col gap-1">
              <span
                className="[overflow-wrap:anywhere]"
                style={{ fontSize, lineHeight, fontWeight }}
              >
                {sample}
              </span>
              <span className="text-muted">{usage}</span>
            </span>
          </li>
        ))}
      </Rows>
    </Box>
  )
}

function Icons() {
  return (
    <Box flush>
      <ul
        role="list"
        className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-x-4 gap-y-1 p-4"
      >
        {(Object.keys(icons) as IconName[]).map((name) => (
          <li key={name} className="flex min-h-9 items-center gap-3">
            <Icon name={name} />
            <span className="truncate font-mono text-sm text-muted">{name}</span>
          </li>
        ))}
      </ul>
    </Box>
  )
}

function Accessibility() {
  return (
    <Box flush>
      <dl className="divide-y divide-line">
        {ACCESSIBILITY.map(([name, what]) => (
          <div
            key={name}
            className="grid gap-x-6 gap-y-1 px-4 py-3 md:grid-cols-[200px_minmax(0,1fr)]"
          >
            <dt className="font-medium">{name}</dt>
            <dd className="max-w-[75ch] text-muted">{rich(what)}</dd>
          </div>
        ))}
      </dl>
    </Box>
  )
}
