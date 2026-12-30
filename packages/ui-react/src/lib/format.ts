import { useLocale } from 'react-aria-components'

interface Format {
  /** 12480 → "12,480" in English, "12 480" in French. */
  number: (value: number) => string
  /** A value with its unit: "40%" in English, "40 %" in French, "40 km" in both. */
  withUnit: (value: number, unit: string) => string
  /** 2026-12-31 → "31 December 2026" in British English, "December 31, 2026" in American English. */
  date: (day: string) => string
  /** For an axis, where there is little room: 12500 → "12.5k" in British English, "12,5 k" in French. */
  compact: (value: number, unit: string) => string
  /** A moment, with the parts that are asked for. `utc`: one that stands for a day alone. */
  moment: (time: number, parts: Intl.DateTimeFormatOptions, utc: boolean) => string
}

/**
 * By default, a browser keeps three decimals: a setting that moves by 0.0005 would show the same number
 * twice. Six are what `tidy` keeps. And what is rounded to zero is written without a sign.
 */
const AS_GIVEN: Intl.NumberFormatOptions = { maximumFractionDigits: 6, signDisplay: 'negative' }

/** How numbers and dates are written, in the language of `UiProvider`. */
export function useFormat(): Format {
  const { locale } = useLocale()
  const number = (value: number) => value.toLocaleString(locale, AS_GIVEN)
  const withUnit = (value: number, unit: string) => {
    if (!unit) return number(value)
    // Each language has its own way with this one: a space or none, after the number or before.
    if (unit === '%')
      return value.toLocaleString(locale, { ...AS_GIVEN, style: 'unit', unit: 'percent' })
    return `${number(value)}\u00A0${unit}`
  }
  return {
    number,
    withUnit,
    // A day alone is read as midnight in UTC: anywhere else, it could be the day before.
    date: (day) => new Date(day).toLocaleDateString(locale, { dateStyle: 'long', timeZone: 'UTC' }),
    compact: (value, unit) => {
      const text = value.toLocaleString(locale, { notation: 'compact', maximumFractionDigits: 1 })
      return unit ? `${text}\u00A0${unit}` : text
    },
    moment: (time, parts, utc) =>
      new Date(time).toLocaleString(locale, utc ? { ...parts, timeZone: 'UTC' } : parts),
  }
}
