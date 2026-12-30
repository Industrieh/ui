import { act, cleanup, fireEvent, render } from '@testing-library/react'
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
      // It measures the letters on a real screen: `unsaid` does without.
      'label-content-name-mismatch': { enabled: false },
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
 * says (WCAG 2.5.3).
 */
function unsaid(): string[] {
  return [
    ...document.querySelectorAll(
      ':is(button,a,[role=menuitem]):is([aria-label],[aria-labelledby])',
    ),
  ].flatMap((control) => {
    const seen = control.cloneNode(true) as Element
    for (const hidden of seen.querySelectorAll('[aria-hidden=true],.ih-hidden')) hidden.remove()
    const written = words(seen.textContent ?? '')
    const name = words(nameOf(control))
    return !written || ` ${name} `.includes(` ${written} `) ? [] : [`${written}: ${name}`]
  })
}

/** Without bullets, a list is no longer one in Safari, and axe says nothing. These two have some, empty. */
const forgottenLists = () =>
  [...document.querySelectorAll(':is(ul, ol)[class*="ih-"]:not([role], .ih-steps, .ih-sort)')].map(
    (list) => list.className,
  )

async function expectNoProblem() {
  expect(await problems()).toEqual([])
  expect(unsaid()).toEqual([])
  expect(forgottenLists()).toEqual([])
}

const files = Object.entries(examples).map(([path, Example]) => ({
  file: path.split('/').at(-1)!,
  Example,
}))

const draw = (Example: React.ComponentType) =>
  render(
    <UiProvider locale="en-GB">
      <Example />
    </UiProvider>,
  )
const buttons = () => [...document.querySelectorAll('button')]

/** A menu, a dialog or a toast is only there once its button is pressed. */
const presses = files.flatMap(({ file, Example }) => {
  draw(Example)
  const names = buttons().map((button) => button.getAttribute('aria-label') ?? button.textContent)
  cleanup()
  return names.map((name, index) => ({ file, name, index, Example }))
})

test('there are examples', () => {
  expect(files.length).toBeGreaterThan(50)
  expect(presses.length).toBeGreaterThan(100)
})

test.each(files)('$file has no accessibility problem', async ({ Example }) => {
  draw(Example)
  await expectNoProblem()
})

test.each(presses)('$file has none after "$name" is pressed', async ({ Example, index }) => {
  draw(Example)
  const button = buttons()[index]!
  const opens = button.hasAttribute('aria-haspopup')
  fireEvent.click(button)
  await act(async () => {})
  if (opens)
    expect(document.querySelector('[role=menu],[role=listbox],[role=dialog]')).not.toBeNull()
  await expectNoProblem()
})
