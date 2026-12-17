import * as React from 'react'

/** Une valeur tenue par l'app si elle la donne, sinon par le composant. */
export function useValue<T>(
  value: T | undefined,
  initial: T,
  onChange?: (value: T) => void,
): [T, (value: T) => void] {
  const [own, setOwn] = React.useState(initial)
  return [
    value === undefined ? own : value,
    (next) => {
      setOwn(next)
      onChange?.(next)
    },
  ]
}
