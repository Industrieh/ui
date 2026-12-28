import { UiMotion } from '@industrieh/ui-motion'
import { Switch } from '@industrieh/ui-react'

import { useSettings } from './settings'

/** The components of the site move, unless the visitor wants to see them without the package. */
export function Motion() {
  return useSettings().motion === 'on' && <UiMotion />
}

/** To compare: the same components, with the package and without. It goes in a Setting. */
export function MotionSwitch() {
  const { motion, setMotion } = useSettings()
  return (
    <Switch bare checked={motion === 'on'} onChange={(isOn) => setMotion(isOn ? 'on' : 'off')}>
      Motion
    </Switch>
  )
}
