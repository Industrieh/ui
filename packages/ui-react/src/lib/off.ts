import * as React from 'react'

/** Set by a Setting that is off: the id of the reason that it writes. Its control is off too. */
export const OffContext: React.Context<string | undefined> = React.createContext<
  string | undefined
>(undefined)

interface Off {
  isOff: boolean
  /** The id of the reason, for `aria-describedby`. */
  why: string | undefined
}

/** Whether a control is off: for a reason of its own, or for the one of its Setting. */
export function useOff(reason: string | undefined): Off {
  const own = React.useId()
  const around = React.useContext(OffContext)
  const why = reason ? own : around
  return { isOff: why !== undefined, why }
}

/** The same for a field of React Aria, which does not see that the `<fieldset>` of its Setting is off. */
export const useIsOff = (disabled: boolean | undefined): boolean =>
  useOff(undefined).isOff || !!disabled
