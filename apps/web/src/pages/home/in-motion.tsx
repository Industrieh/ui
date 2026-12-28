import { Button } from '@industrieh/ui-react'

import { Install } from '../../site/install'
import { href } from '../../site/route'
import { MotionSample } from '../motion-sample'
import { Heading } from './heading'

/** How to get the components to move, and some of them, to try with the package and without. */
export function InMotion() {
  return (
    <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex min-w-0 flex-col items-start gap-6">
        <Heading title="It moves, if you want it to">
          A dialog that settles, rows that slide to their place, a mark that follows the choice.
          Quick enough never to wait. It is a package of its own: its styles and one component to
          add, nothing to change in the screens, and an app without it works the same.
        </Heading>
        <div className="w-full">
          <Install packages={['@industrieh/ui-motion']} />
        </div>
        <Button href={href({ page: 'start', section: 'motion' })}>Add motion to an app</Button>
      </div>
      <MotionSample short />
    </section>
  )
}
