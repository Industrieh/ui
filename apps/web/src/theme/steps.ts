/** The steps of a theme being made: what "Undo" goes back to, and "Redo" does again. */
import { isSameTheme, type Values } from './values'

export interface Steps {
  values: Values
  /** What to go back to, the latest last. */
  past: Values[]
  future: Values[]
  /** The setting that moved last, and when: a slider that is dragged is one step, not a hundred. */
  last: { key: string; at: number } | null
}

export type Step =
  /** `key`: the setting that moves. `at`: when, in milliseconds. */
  { type: 'set'; values: Values; key?: string; at: number } | { type: 'undo' } | { type: 'redo' }

const LONGEST_PAST = 200
const ONE_GESTURE = 800

export const startWith = (values: Values): Steps => ({ values, past: [], future: [], last: null })

export function reduce(steps: Steps, step: Step): Steps {
  const { values, past, future } = steps
  if (step.type === 'undo') {
    const before = past.at(-1)
    if (!before) return steps
    return { values: before, past: past.slice(0, -1), future: [values, ...future], last: null }
  }
  if (step.type === 'redo') {
    const [next, ...rest] = future
    return next ? { values: next, past: [...past, values], future: rest, last: null } : steps
  }
  // A step that changes nothing: going back to it would do nothing either, and "Undo" seem broken.
  if (isSameTheme(step.values, values)) return { ...steps, values: step.values }
  const { key, at } = step
  const sameGesture =
    key !== undefined && steps.last?.key === key && at - steps.last.at < ONE_GESTURE
  return {
    values: step.values,
    past: sameGesture ? past : [...past, values].slice(-LONGEST_PAST),
    future: [],
    last: key === undefined ? null : { key, at },
  }
}
