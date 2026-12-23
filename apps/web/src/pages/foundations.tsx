import { Box, Icon, type IconName, icons } from '@industrieh/ui-react'
import tokens from '@industrieh/ui-styles/tokens.json'
import type { ReactNode } from 'react'

import { source } from '../site/links'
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

/** Rows separated by a thin line, in a box without padding. */
function Rows({ children }: { children: ReactNode }) {
  return <ul className="divide-y divide-line">{children}</ul>
}

function Swatch({ name }: { name: string }) {
  return (
    <span
      className="block size-9 flex-none rounded-inner border border-line"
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
              <span className="flex items-center">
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

export function Foundations() {
  const text = tokens.type.groups[0]!
  return (
    <div className="flex flex-col gap-12">
      <div className="flex max-w-[70ch] flex-col gap-2">
        <h1>Foundations</h1>
        <p className="text-muted">
          Every value below comes from{' '}
          <a href={source('packages/ui-styles/tokens.json')}>tokens.json</a>, the only source of
          colors, sizes and radii. In CSS, each one is a variable:{' '}
          <code className="font-mono text-sm">var(--ih-block)</code>. With Tailwind, a class:{' '}
          <code className="font-mono text-sm">bg-block</code>.
        </p>
      </div>

      <Part
        title="Color"
        intro="Color signals, it does not decorate. Green says it is done, amber that it needs a look, red that it is broken. Always with a word or an icon. The five identity colors say who a mark belongs to, never a state, and always come with a name. The four code colors only show in a block of code. The swatches follow the theme and the accent chosen at the top; the values are those of bone."
      >
        <div className="flex flex-col gap-6">
          {COLORS.map((group) => (
            <Box key={group.title} title={group.title} count={group.tokens.length} flush>
              <Rows>
                {group.tokens.map((t) => (
                  <li
                    key={t.name}
                    className="grid grid-cols-[36px_minmax(0,1fr)] items-center gap-x-4 gap-y-1 px-4 py-3 md:grid-cols-[36px_160px_220px_minmax(0,1fr)]"
                  >
                    <Swatch name={t.name} />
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
                    className="truncate"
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

      <Part title="Radius" intro="The smaller the item, the smaller the radius.">
        <Measures list={tokens.radius.tokens} kind="radius" />
      </Part>

      <Part title="Space" intro="16px between two boxes and inside a box.">
        <Measures list={tokens.spacing.tokens} kind="space" />
      </Part>

      <Part
        title="Sizes and motion"
        intro="Controls are 36px high on a computer and 44px on a phone. Motion is short, and only answers an action."
      >
        <Measures list={[...tokens.sizes.tokens, ...tokens.durations.tokens]} />
      </Part>

      <Part
        title="Icons"
        intro="A 16px grid, with a 1.5 stroke. The solid shapes tell the kind of an object, never its state."
      >
        <Box flush>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-x-4 gap-y-1 p-4">
            {(Object.keys(icons) as IconName[]).map((name) => (
              <li key={name} className="flex min-h-9 items-center gap-3">
                <Icon name={name} />
                <span className="truncate font-mono text-sm text-muted">{name}</span>
              </li>
            ))}
          </ul>
        </Box>
      </Part>
    </div>
  )
}
