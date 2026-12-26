import { useCallback, useEffect, useMemo, useReducer } from 'react'

import { changed, readTheme, type Values, writeTheme } from '../../theme/values'

interface State {
  values: Values
  /** What to go back to, the latest last. */
  past: Values[]
  future: Values[]
  /** The setting that moved last, and when: a slider that is dragged is one step, not a hundred. */
  last: { key: string; at: number } | null
}

type Action =
  | { type: 'set'; values: Values; key: string | undefined; at: number }
  | { type: 'undo' }
  | { type: 'redo' }

const STEPS = 200
const ONE_GESTURE = 800

function reduce(state: State, action: Action): State {
  const { values, past, future } = state
  if (action.type === 'undo') {
    const before = past.at(-1)
    if (!before) return state
    return { values: before, past: past.slice(0, -1), future: [values, ...future], last: null }
  }
  if (action.type === 'redo') {
    const [next, ...rest] = future
    return next ? { values: next, past: [...past, values], future: rest, last: null } : state
  }
  const { key, at } = action
  const same = key !== undefined && state.last?.key === key && at - state.last.at < ONE_GESTURE
  return {
    values: action.values,
    past: same ? past : [...past, values].slice(-STEPS),
    future: [],
    last: key === undefined ? null : { key, at },
  }
}

const KEY = 'ih-site-draft'

/** The theme of the last visit. A browser can refuse to keep anything: it starts from nothing. */
function load(): Values {
  try {
    return readTheme(localStorage.getItem(KEY) ?? '').values
  } catch {
    return {}
  }
}

function save(values: Values): void {
  try {
    localStorage.setItem(KEY, writeTheme(values))
  } catch {
    // Nothing to do: the theme lasts until the page is closed.
  }
}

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
  const [state, dispatch] = useReducer(reduce, null, () => ({
    values: load(),
    past: [],
    future: [],
    last: null,
  }))
  const { values, past, future } = state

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

  useEffect(() => save(values), [values])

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
