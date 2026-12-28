import * as React from 'react'

import { useKeptFocus } from '../lib/focus'
import { useLabels } from '../lib/labels'
import { Button } from './button'

export interface BackProps {
  /** The back button was pressed. The button is only there with this, or with `backHref`. */
  onBack?: () => void
  /** Where the back button leads: makes it a link. */
  backHref?: string
  /** The name of the back button: where it leads, "Back to the sites". "Back" by default. */
  backLabel?: string
}

interface BackButtonProps extends BackProps {
  /** The bar it is in. */
  bar: React.RefObject<HTMLElement | null>
  /** An arrow alone. */
  iconOnly?: boolean
}

/** Internal: the way back of a ScreenBar, and of an ActionBar, with its name. */
export function BackButton({
  bar,
  onBack,
  backHref,
  backLabel,
  iconOnly,
}: BackButtonProps): React.JSX.Element | null {
  const labels = useLabels()
  const shown = !!backHref || !!onBack
  // On the first step, there is no way back any more: what follows it in the bar takes the focus.
  const keepFocus = useKeptFocus(shown ? ['back'] : [], () =>
    bar.current?.querySelector('a, button'),
  )
  if (!shown) return null
  const name = backLabel ?? labels.back
  const shared = {
    ...keepFocus('back'),
    variant: 'ghost',
    icon: 'arrow-left',
    label: iconOnly ? name : undefined,
    children: iconOnly ? undefined : name,
    onClick: () => onBack?.(),
  } as const
  return backHref ? <Button {...shared} href={backHref} /> : <Button {...shared} />
}
