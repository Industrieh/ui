import { Select, Slider } from '@industrieh/ui-react'
import { type ReactNode, useState } from 'react'

import { readColor } from '../../theme/browser'
import { Look } from '../../theme/checks'
import { writeColor } from '../../theme/color'
import { mainColor, roundness, roundnessOf, tint, type Tint, tintOf } from '../../theme/quick'
import { SHIPPED, shippedAs } from '../../theme/shipped'
import type { Theme, Values } from '../../theme/values'
import { ColorField } from './inputs'
import type { ThemeState } from './use-theme'

/** A choice, and the theme it gave: it is forgotten as soon as the theme changes another way. */
interface Kept<Choice> {
  choice: Choice
  /** What it was applied to: moving a slider never starts from its own result. */
  from: Values
  gave: Values
}

/** A setting that changes many variables: read from the theme, then kept as it was chosen. */
function useQuick<Choice>(
  { values, set }: ThemeState,
  key: string,
  read: (values: Values) => Choice,
  apply: (values: Values, choice: Choice) => Values,
): [Choice, (choice: Choice) => void] {
  const [kept, setKept] = useState<Kept<Choice> | null>(null)
  const mine = kept?.gave === values ? kept : null
  const choose = (choice: Choice) => {
    const from = mine?.from ?? values
    const gave = apply(from, choice)
    setKept({ choice, from, gave })
    set(gave, key)
  }
  return [mine ? mine.choice : read(values), choose]
}

/** A theme that is none of the ones to import. */
const YOURS = 'Yours'

export function QuickTab({
  theme,
  mode,
  onStart,
}: {
  theme: ThemeState
  mode: Theme
  /** One of the themes to import takes the place of this one. */
  onStart: (values: Values, label: string) => void
}) {
  const start = shippedAs(theme.values)?.label ?? YOURS
  const [gray, setGray] = useQuick<Tint>(
    theme,
    'tint',
    (values) => tintOf(values, readColor),
    (values, choice) => tint(values, choice, readColor),
  )
  const [main, setMain] = useQuick(
    theme,
    'main',
    (values) => {
      const color = new Look(values, readColor).color('action', mode)
      return color ? writeColor(color) : ''
    },
    (values, choice) => {
      const color = readColor(choice)
      return color ? mainColor(values, color, readColor) : values
    },
  )
  const [round, setRound] = useQuick(theme, 'round', roundnessOf, roundness)

  return (
    <div className="flex flex-col gap-6 p-4">
      <p className="text-muted">
        A theme to start from, then three choices for all of it, both light and dark. Refine each
        variable in the next tabs.
      </p>
      <Choice note="A theme that an app can import as it is, or that you change here.">
        <Select
          label="Start from"
          value={start}
          onChange={(label) => {
            const next = SHIPPED.find((one) => one.label === label)
            if (next) onStart(next.values, next.label)
          }}
          options={[
            ...SHIPPED.map(({ label }) => label),
            ...(start === YOURS ? [{ value: YOURS, label: YOURS, disabled: true }] : []),
          ]}
        />
      </Choice>
      <Choice note="The main button, what is on, the active tab. Made darker or lighter where it would be hard to see.">
        <ColorField
          name="the main color"
          label="Main color"
          value={main}
          check={(text) => (readColor(text) ? null : 'is not a color')}
          onChange={setMain}
        />
      </Choice>
      <Choice note="Of the backgrounds, the lines and the texts. Their contrasts do not change.">
        <Slider
          label="Tint of the grays"
          max={360}
          value={gray.hue}
          // On a gray, a hue alone would do nothing: the slider would seem broken.
          onChange={(hue) => setGray({ hue, strength: gray.strength || 30 })}
        />
        <Hues />
        <Slider
          label="Strength of the tint"
          unit="%"
          value={gray.strength}
          onChange={(strength) => setGray({ ...gray, strength })}
        />
      </Choice>
      <Choice note="Every radius at once. 100% is the default theme.">
        <Slider label="Roundness" unit="%" max={200} step={5} value={round} onChange={setRound} />
      </Choice>
    </div>
  )
}

function Choice({ note, children }: { note: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      {children}
      <p className="text-sm text-muted">{note}</p>
    </div>
  )
}

/** The hues, under the slider that picks one. */
function Hues() {
  return (
    <div
      aria-hidden
      className="-mt-2 h-2 rounded-full"
      style={{
        // All the hues of a screen, in the order of the slider: data, not the color of a component.
        backgroundImage:
          'linear-gradient(in oklch longer hue 90deg, oklch(0.7 0.12 0), oklch(0.7 0.12 360))',
      }}
    />
  )
}
