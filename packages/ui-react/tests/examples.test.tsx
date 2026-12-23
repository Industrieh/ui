import { act, render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import axe from 'axe-core'
import * as React from 'react'
import { expect, test } from 'vitest'

import { UiProvider } from '../src/index'

/*
 * Every example of the site, read by axe: names, roles, states, structure. Colors are out of its
 * reach here, without a layout: the tests of ui-styles measure them.
 */
const examples = import.meta.glob<React.ComponentType>('../../../apps/web/src/examples/*.tsx', {
  import: 'default',
  eager: true,
})

/** What is wrong in the page, in words. */
async function problems(): Promise<string[]> {
  const { violations } = await axe.run(document.body, {
    resultTypes: ['violations'],
    rules: {
      'color-contrast': { enabled: false },
      // An example is a piece of a page, outside of any landmark.
      region: { enabled: false },
    },
  })
  return violations.flatMap((v) => v.nodes.map((n) => `${v.id}, ${v.help}: ${n.html}`))
}

test('there are examples', () => {
  expect(Object.keys(examples).length).toBeGreaterThan(50)
})

test.each(Object.entries(examples).map(([path, Example]) => [path.split('/').at(-1)!, Example]))(
  '%s has no accessibility problem, closed and open',
  async (_, Example) => {
    render(
      <UiProvider locale="en-GB">
        {/* oxlint-disable-next-line react/static-components */}
        <Example />
      </UiProvider>,
    )
    expect(await problems()).toEqual([])

    // A menu, a list or a calendar only exists once it is open.
    const trigger = document.querySelector<HTMLElement>('[aria-haspopup]')
    if (!trigger) return
    await userEvent.setup().click(trigger)
    await act(async () => {})
    expect(document.querySelector('[role=menu],[role=listbox],[role=dialog]')).not.toBeNull()
    expect(await problems()).toEqual([])
  },
)
