import * as ui from '@industrieh/ui-react'
import { Button, type IconName, icons, Stats } from '@industrieh/ui-react'
import * as desktop from '@industrieh/ui-react/desktop'
import tokens from '@industrieh/ui-styles/tokens.json'

import { href } from '../../site/route'
import { Desktop } from './desktop'
import { Heading } from './heading'
import { Hero } from './hero'
import { Language } from './language'
import { OnPhone } from './on-phone'
import { Studio } from './studio'
import { Tiles } from './tiles'

/** The first page of the site: what there is, shown rather than told. One file per part. */
export function Home() {
  return (
    <div className="flex flex-col gap-20 pt-4 pb-8">
      <Hero />
      <Stats label="The design system in numbers" items={NUMBERS} />
      <Studio />
      <Tiles />
      <Language />
      <Desktop />
      <OnPhone />
      <End />
    </div>
  )
}

/** Components are the exports whose name starts with a capital: Button, ListRow, UiProvider. */
const countComponents = (module: object) =>
  Object.keys(module).filter((name) => /^[A-Z]/.test(name)).length

/** What there is, and a way to it. */
const NUMBERS: { label: string; value: number; icon: IconName; href: string }[] = [
  {
    label: 'Components',
    value: countComponents(ui) + countComponents(desktop),
    icon: 'overview',
    href: href({ page: 'components' }),
  },
  {
    label: 'Icons',
    value: Object.keys(icons).length,
    icon: 'shape-star',
    href: href({ page: 'foundations', section: 'icons' }),
  },
  {
    label: 'Colors',
    value: tokens.color.tokens.length,
    icon: 'circle',
    href: href({ page: 'foundations', section: 'color' }),
  },
]

function End() {
  return (
    <section className="flex flex-col gap-6 border-t border-line pt-12">
      <Heading title="Start in four steps">
        Install the packages, import the styles, mark the page, build a screen.
      </Heading>
      <div className="flex flex-wrap gap-2">
        <Button variant="primary" href={href({ page: 'start' })}>
          Get started
        </Button>
        <Button href={href({ page: 'foundations' })}>See the foundations</Button>
      </div>
    </section>
  )
}
