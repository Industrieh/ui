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

const words = (text: string) => (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).join(' ')

/** What names a control instead of its own text. An id can be its own: it then stands for its label. */
const nameOf = (control: Element) => {
  const label = control.getAttribute('aria-label') ?? ''
  const ids = control.getAttribute('aria-labelledby')?.split(' ')
  return ids
    ? ids
        .map((id) => (id === control.id ? label : document.getElementById(id)?.textContent))
        .join(' ')
    : label
}

/**
 * What is written on a control has to be in its name, word for word: it is what someone who dictates
 * says (WCAG 2.5.3). axe knows this rule, but needs a real screen for it.
 */
function unsaid(): string[] {
  return [
    ...document.querySelectorAll(
      ':is(button,a,[role=menuitem]):is([aria-label],[aria-labelledby])',
    ),
  ].flatMap((control) => {
    const seen = control.cloneNode(true) as Element
    for (const hidden of seen.querySelectorAll('[aria-hidden=true],.ih-hidden')) hidden.remove()
    const written = words(seen.textContent ?? ''),
      name = words(nameOf(control))
    return !written || ` ${name} `.includes(` ${written} `) ? [] : [`${written}: ${name}`]
  })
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
    expect(unsaid()).toEqual([])

    // A menu, a list or a calendar only exists once it is open.
    const trigger = document.querySelector<HTMLElement>('[aria-haspopup]')
    if (!trigger) return
    await userEvent.setup().click(trigger)
    await act(async () => {})
    expect(document.querySelector('[role=menu],[role=listbox],[role=dialog]')).not.toBeNull()
    expect(await problems()).toEqual([])
    expect(unsaid()).toEqual([])
  },
)
