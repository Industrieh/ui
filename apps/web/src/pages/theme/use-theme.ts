import { useCallback, useEffect, useMemo, useReducer } from 'react'

import { load, save } from '../../site/storage'
import { reduce, startWith } from '../../theme/steps'
import { changed, readTheme, type Values, writeTheme } from '../../theme/values'

const KEY = 'ih-site-draft'

/** The theme of the last visit. */
const lastOne = () => startWith(readTheme(load(KEY) ?? '').values)

/** A text that is being written has its own undo. */
const isWriting = (target: EventTarget | null) =>
  target instanceof Element &&
  target.closest('textarea, input:not([type="range"], [type="color"], [type="checkbox"])') !== null

export interface ThemeState {
  values: Values
  /** `key`: the setting that moves. Its moves in a row are undone together. */
  set: (values: Values, key?: string) => void
  /** One variable. An empty value takes its line out. */
  setOne: (name: string, value: string) => void
  undo: () => void
  redo: () => void
  canUndo: boolean
  canRedo: boolean
}

/** The theme being made, with its steps to go back, kept for the next visit. */
export function useTheme(): ThemeState {
  const [{ values, past, future }, dispatch] = useReducer(reduce, null, lastOne)

  const set = useCallback(
    (next: Values, key?: string) => dispatch({ type: 'set', values: next, key, at: Date.now() }),
    [],
  )
  const setOne = useCallback(
    (name: string, value: string) => set(changed({ ...values, [name]: value }), name),
    [values, set],
  )
  const undo = useCallback(() => dispatch({ type: 'undo' }), [])
  const redo = useCallback(() => dispatch({ type: 'redo' }), [])

  useEffect(() => save(KEY, writeTheme(values)), [values])

  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      const letter = e.key.toLowerCase()
      if (!(e.ctrlKey || e.metaKey) || e.altKey || isWriting(e.target)) return
      const again = letter === 'y' || (letter === 'z' && e.shiftKey)
      if (!again && letter !== 'z') return
      e.preventDefault()
      dispatch({ type: again ? 'redo' : 'undo' })
    }
    document.addEventListener('keydown', press)
    return () => document.removeEventListener('keydown', press)
  }, [])

  return useMemo(
    () => ({
      values,
      set,
      setOne,
      undo,
      redo,
      canUndo: past.length > 0,
      canRedo: future.length > 0,
    }),
    [values, set, setOne, undo, redo, past.length, future.length],
  )
}
