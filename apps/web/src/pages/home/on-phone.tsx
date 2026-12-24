import { Button } from '@industrieh/ui-react'

import { Phone } from '../../site/phone'
import { href, phoneUrl } from '../../site/route'
import { useSettings } from '../../site/settings'
import { Heading } from './heading'

/** A small app in a phone. */
export function OnPhone() {
  const { setScreen } = useSettings()
  return (
    <section className="grid items-center gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="flex flex-col items-start gap-6">
        <Heading title="The same components, on a phone">
          Controls grow to 44px for the thumb, rows fold, details take the whole screen. This small
          app works: open a ticket, mark it as done, undo it.
        </Heading>
        {/* On a phone, the app takes the screen instead of a drawing of a phone. */}
        <div className="md:hidden">
          <Button icon="external" href={phoneUrl('app')}>
            Open the app
          </Button>
        </div>
        <div className="hidden md:block">
          <Button
            href={href({ page: 'components', id: 'button' })}
            onClick={() => setScreen('phone')}
          >
            See the components on a phone
          </Button>
        </div>
      </div>
      <div className="hidden md:block">
        <Phone screen="app" label="A small app, on a phone" />
      </div>
    </section>
  )
}
