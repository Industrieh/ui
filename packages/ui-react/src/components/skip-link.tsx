import * as React from 'react'

import { useLabels } from '../lib/labels'

/**
 * Internal: the first stop of the keyboard in a bar, shown only then. It goes past the bar, to the
 * title of the page, and past a side menu that comes before it. Without a title, to `<main>`.
 */
export function SkipLink(): React.JSX.Element {
  const labels = useLabels()
  return (
    <button
      type="button"
      className="ih-btn ih-skip"
      onClick={() => {
        const start =
          document.querySelector<HTMLElement>('main h1') ?? document.querySelector('main')
        if (!start) return
        // Reached by this button and by nothing else.
        start.tabIndex = -1
        start.focus()
      }}
    >
      {labels.skip}
    </button>
  )
}
