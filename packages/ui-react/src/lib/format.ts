import { useLocale } from 'react-aria-components'

interface Format {
  /** 12480 → "12,480" in English, "12 480" in French. */
  number: (value: number) => string
  /** A value with its unit: "40%" in English, "40 %" in French, "40 km" in both. */
  withUnit: (value: number, unit: string) => string
}

/** How numbers are written, in the language of `UiProvider`. */
export function useFormat(): Format {
  const { locale } = useLocale()
  const number = (value: number) => value.toLocaleString(locale)
  return {
    number,
    withUnit: (value, unit) => {
      if (!unit) return number(value)
      const gap = unit === '%' && !locale.startsWith('fr') ? '' : '\u00A0'
      return `${number(value)}${gap}${unit}`
    },
  }
}
