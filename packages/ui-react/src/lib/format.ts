import { useLocale } from 'react-aria-components'

interface Format {
  /** 12480 → "12,480" in English, "12 480" in French. */
  number: (value: number) => string
  /** A value with its unit: "40%" in English, "40 %" in French, "40 km" in both. */
  withUnit: (value: number, unit: string) => string
  /** 2026-12-31 → "31 December 2026" in British English, "December 31, 2026" in American English. */
  date: (day: string) => string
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
  return {
    number,
    withUnit: (value, unit) => {
      if (!unit) return number(value)
      // Each language has its own way with this one: a space or none, after the number or before.
      if (unit === '%')
        return value.toLocaleString(locale, { ...AS_GIVEN, style: 'unit', unit: 'percent' })
      return `${number(value)}\u00A0${unit}`
    },
    // A day alone is read as midnight in UTC: anywhere else, it could be the day before.
    date: (day) => new Date(day).toLocaleDateString(locale, { dateStyle: 'long', timeZone: 'UTC' }),
  }
}
