import { Field, Slider } from '@industrieh/ui-react'
import { useState } from 'react'

import { readColor } from '../../theme/browser'
import { toHex, writeColor } from '../../theme/color'

interface ValueFieldProps {
  label: string
  hideLabel?: boolean
  hint?: string
  value: string
  /** What is wrong with a text, or null: only a right one is given. */
  check: (text: string) => string | null
  onChange: (value: string) => void
}

/** A value to write by hand. The theme only takes it once CSS can read it. */
export function ValueField({ value, check, onChange, ...field }: ValueFieldProps) {
  /** The text as it is written, for as long as the theme still has the value it gave. */
  const [draft, setDraft] = useState<{ text: string; value: string } | null>(null)
  const [writing, setWriting] = useState(false)
  const text = draft?.value === value ? draft.text : value
  const wrong = check(text.trim())

  const write = (next: string) => {
    const right = next.trim() !== '' && check(next.trim()) === null
    setDraft({ text: next, value: right ? next.trim() : value })
    if (right) onChange(next.trim())
  }

  return (
    <Field
      {...field}
      // Not while it is written: every text starts by being wrong.
      {...(wrong !== null && !writing ? { error: `This ${wrong}.` } : {})}
      className="font-mono"
      value={text}
      spellCheck={false}
      autoComplete="off"
      onFocus={() => setWriting(true)}
      onBlur={() => {
        setWriting(false)
        if (wrong === null || text.trim() === '') setDraft(null)
      }}
      onChange={(e) => write(e.currentTarget.value)}
    />
  )
}

interface ColorFieldProps {
  /** What the color is for, for screen readers: `block, light theme`. */
  name: string
  label: string
  value: string
  /** The color to show, when the value points to another one. */
  shown?: string
  check: (text: string) => string | null
  onChange: (value: string) => void
  /** Lets the color be see-through. */
  opacity?: boolean
}

/** A color: picked by eye, or written. */
export function ColorField({
  name,
  label,
  value,
  shown = value,
  check,
  onChange,
  opacity,
}: ColorFieldProps) {
  const color = readColor(shown)
  const alpha = color?.alpha ?? 1
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex items-end gap-2">
        <label className="flex w-12 flex-none flex-col gap-1.5">
          <span className="font-medium whitespace-nowrap">{label}</span>
          <input
            type="color"
            aria-label={`Pick ${name}`}
            className="h-9 w-12 cursor-pointer rounded-control border border-control bg-well p-1 pointer-coarse:h-11 [&::-moz-color-swatch]:rounded-inner [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch]:rounded-inner [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0"
            value={
              color ? toHex(color).toLowerCase() : toHex({ red: 0, green: 0, blue: 0, alpha: 1 })
            }
            onChange={(e) => {
              const picked = readColor(e.currentTarget.value)
              if (picked) onChange(writeColor({ ...picked, alpha }))
            }}
          />
        </label>
        <div className="min-w-0 flex-1">
          <ValueField
            label={`Value of ${name}`}
            hideLabel
            value={value}
            check={check}
            onChange={onChange}
          />
        </div>
      </div>
      {opacity && color && (
        <Slider
          label="Opacity"
          unit="%"
          value={Math.round(alpha * 100)}
          onChange={(percent) => onChange(writeColor({ ...color, alpha: percent / 100 }))}
        />
      )}
    </div>
  )
}
