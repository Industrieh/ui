import { Box, Icon, type IconName, icons } from '@industrieh/ui-react'
import tokens from '@industrieh/ui-styles/tokens.json'
import { type ReactNode, useEffect } from 'react'

import { source } from '../site/links'
import { rich } from '../site/rich'
import { goTo } from '../site/route'
import { Part } from '../site/section'

interface Token {
  name: string
  value: string
  usage: string
}

/** The colors that tell a state, apart from the others. */
const STATES = ['ok', 'warn', 'danger']
const isState = (name: string) => STATES.some((s) => name === s || name.startsWith(`${s}-`))
const isIdentity = (name: string) => name.startsWith('identity-')
const isCode = (name: string) => name.startsWith('code-')

const COLORS = [
  {
    title: 'Surfaces and text',
    tokens: tokens.color.tokens.filter(
      (t) =>
        !isState(t.name) && !isIdentity(t.name) && !isCode(t.name) && !t.name.startsWith('logo'),
    ),
  },
  { title: 'States', tokens: tokens.color.tokens.filter((t) => isState(t.name)) },
  { title: 'Identity', tokens: tokens.color.tokens.filter((t) => isIdentity(t.name)) },
  { title: 'Code', tokens: tokens.color.tokens.filter((t) => isCode(t.name)) },
  { title: 'Logo', tokens: tokens.color.tokens.filter((t) => t.name.startsWith('logo')) },
]

/** What every component shares. The rest is on the page of each one. */
const ACCESSIBILITY = [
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
] as const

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
        {list.map((t) => (
          <li
            key={t.name}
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
                <Sample kind={kind} value={t.value} />
              </span>
            )}
            <span>
              <span className="font-mono text-sm">{t.name}</span>{' '}
              <span className="text-sm text-muted tabular-nums">{t.value}</span>
            </span>
            <span className={kind ? 'col-start-2 text-muted sm:col-start-3' : 'text-muted'}>
              {t.usage}
            </span>
          </li>
        ))}
      </Rows>
    </Box>
  )
}

export function Foundations({ section }: { section?: string }) {
  useEffect(() => {
    if (section) goTo(document.getElementById(section))
  }, [section])
  const text = tokens.type.groups[0]!
  return (
    <div className="flex flex-col gap-12">
      <div className="flex max-w-[70ch] flex-col gap-2">
        <h1>Foundations</h1>
        <p className="text-muted">
          Every value below comes from{' '}
          <a href={source('packages/ui-styles/tokens.json')}>tokens.json</a>
          {rich(
            ', the only source of colors, sizes and radii. In CSS, each one is a variable: `var(--ih-block)`. With Tailwind, a class: `bg-block`.',
          )}
        </p>
      </div>

      <Part
        id="color"
        title="Color"
        intro="Color signals, it does not decorate: green says it is done, amber that it needs a look, red that it is broken. The swatches follow the theme and the accent chosen at the top; the values are those of bone."
      >
        <div className="flex flex-col gap-6">
          {COLORS.map((group) => (
            <Box key={group.title} title={group.title} level={3} count={group.tokens.length} flush>
              <Rows>
                {group.tokens.map((t) => (
                  <li
                    key={t.name}
                    className="grid grid-cols-[36px_minmax(0,1fr)] items-center gap-x-4 gap-y-1 px-4 py-3 md:grid-cols-[36px_160px_220px_minmax(0,1fr)]"
                  >
                    <span className="row-span-3 self-start md:row-span-1">
                      <Swatch name={t.name} />
                    </span>
                    <span className="font-mono text-sm">{t.name}</span>
                    <span className="col-start-2 flex gap-4 md:col-start-auto">
                      <Hex theme="Dark" value={t.value.dark} />
                      <Hex theme="Light" value={t.value.light} />
                    </span>
                    <span className="col-start-2 text-muted md:col-start-auto">{t.usage}</span>
                  </li>
                ))}
              </Rows>
            </Box>
          ))}
        </div>
      </Part>

      <Part
        id="text"
        title="Text"
        intro="Barlow everywhere, in three weights: 400 for reading, 500 for buttons and labels, 600 for titles. Sentence case, no spaced-out capitals."
      >
        <Box flush>
          <Rows>
            {text.styles.map((s) => (
              <li
                key={s.name}
                className="grid gap-x-6 gap-y-1 px-4 py-4 md:grid-cols-[200px_minmax(0,1fr)] md:items-baseline"
              >
                <span className="flex flex-col">
                  <span className="font-mono text-sm">{s.name}</span>
                  <span className="text-sm text-muted tabular-nums">
                    {s.fontSize} / {s.lineHeight}, {s.fontWeight}
                  </span>
                </span>
                <span className="flex min-w-0 flex-col gap-1">
                  <span
                    className="[overflow-wrap:anywhere]"
                    style={{
                      fontSize: s.fontSize,
                      lineHeight: s.lineHeight,
                      fontWeight: s.fontWeight,
                    }}
                  >
                    {s.sample}
                  </span>
                  <span className="text-muted">{s.usage}</span>
                </span>
              </li>
            ))}
          </Rows>
        </Box>
      </Part>

      <Part id="radius" title="Radius" intro="The smaller the item, the smaller the radius.">
        <Measures list={tokens.radius.tokens} kind="radius" />
      </Part>

      <Part id="space" title="Space" intro="16px between two boxes and inside a box.">
        <Measures list={tokens.spacing.tokens} kind="space" />
      </Part>

      <Part
        id="sizes"
        title="Sizes and motion"
        intro="Controls are 36px high on a computer and 44px on a phone. Motion is short, and only answers an action."
      >
        <Measures list={[...tokens.sizes.tokens, ...tokens.durations.tokens]} />
      </Part>

      <Part
        id="icons"
        title="Icons"
        intro="A 16px grid, with a 1.5 stroke. The solid shapes tell the kind of an object, never its state."
      >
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
      </Part>

      <Part
        id="accessibility"
        title="Accessibility"
        intro="The components follow WCAG 2.2, level AA. What each one does for the keyboard and for screen readers is on its page."
      >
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
      </Part>
    </div>
  )
}
