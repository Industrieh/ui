import * as React from 'react'

import { clamp } from './number'

/**
 * A value held by the app when it provides one, otherwise by the component, which starts at `initial`.
 * `null` is a value: a component that has no use for it gives `value ?? undefined`.
 */
export function useValue<T>(
  value: T | undefined,
  initial: T,
  onChange?: (value: Exclude<T, undefined>) => void,
): [T, (value: Exclude<T, undefined>) => void] {
  const [own, setOwn] = React.useState(initial)
  // The first choice of a list that came later. From then on it stays, whatever is added before it.
  if (own === undefined && initial !== undefined) setOwn(initial)
  return [
    value === undefined ? own : value,
    (next) => {
      setOwn(next)
      onChange?.(next)
    },
  ]
}

interface NumberProps {
  value: number | undefined
  defaultValue: number
  min: number
  max: number
  onChange: ((value: number) => void) | undefined
}

/**
 * The same, for a number between two bounds. What the component holds stays between them, even when
 * they change. What the app holds is said as it is.
 */
export function useNumber({
  value,
  defaultValue,
  min,
  max,
  onChange,
}: NumberProps): [number, (value: number) => void] {
  const [own, set] = useValue(value ?? undefined, defaultValue, onChange)
  return [value ?? clamp(own, min, max), set]
}
