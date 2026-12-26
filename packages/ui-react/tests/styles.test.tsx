import * as React from 'react'
import { expect, test } from 'vitest'

import { componentsCss, readRules } from '../../ui-styles/scripts/components.ts'
import { Launch, WindowBar } from '../src/desktop'
import {
  Callout,
  CodeBlock,
  Heading,
  Preview,
  PropsTable,
  Prose,
  Step,
  Steps,
  TableOfContents,
} from '../src/docs'
import {
  Accordion,
  AppBar,
  Board,
  Box,
  Button,
  Dialog,
  Drawer,
  EmptyState,
  Field,
  Figure,
  Footer,
  Icon,
  ListRow,
  Notice,
  Page,
  SaveBar,
  Section,
  Setting,
  Stats,
  Switch,
  Tabs,
  Toast,
} from '../src/index'
import { show } from './show'

const no = () => {}

/** Every component that takes content from the app, with this content in each of its places. */
const PLACES: Record<string, (it: React.ReactNode) => React.ReactNode> = {
  Accordion: (it) => (
    <Accordion
      defaultValue="a"
      items={[{ id: 'a', title: it, detail: it, aside: it, content: it }]}
    />
  ),
  AppBar: (it) => <AppBar name="shop">{it}</AppBar>,
  'AppBar compact': (it) => (
    <AppBar name="shop" compact>
      {it}
    </AppBar>
  ),
  Board: (it) => <Board label="Board" columns={[{ id: 'a', label: 'A', aside: it }]} cards={[]} />,
  Box: (it) => (
    <Box title={it} aside={it} footer={it}>
      {it}
    </Box>
  ),
  'Box screen': (it) => <Box screen>{it}</Box>,
  Callout: (it) => <Callout title={it}>{it}</Callout>,
  CodeBlock: (it) => <CodeBlock title={it} code="" />,
  Dialog: (it) => (
    <Dialog inline open onClose={no} title="Dialog" actions={it}>
      {it}
    </Dialog>
  ),
  Drawer: (it) => (
    <Drawer inline open onClose={no} title={it} footer={it}>
      {it}
    </Drawer>
  ),
  EmptyState: (it) => (
    <EmptyState title="Nothing" action={it}>
      {it}
    </EmptyState>
  ),
  Figure: (it) => <Figure value={1} label={it} trend={it} />,
  Footer: (it) => <Footer>{it}</Footer>,
  Heading: (it) => <Heading id="a">{it}</Heading>,
  Launch: (it) => (
    <Launch title={it} text={it}>
      {it}
    </Launch>
  ),
  ListRow: (it) => <ListRow title={it} tags={it} detail={it} aside={it} />,
  Notice: (it) => (
    <Notice title={it} action={it}>
      {it}
    </Notice>
  ),
  Page: (it) => (
    <Page title="Page" note={it} action={it}>
      {it}
    </Page>
  ),
  Preview: (it) => (
    <Preview label="Preview" code="a" title={it} caption={it}>
      {it}
    </Preview>
  ),
  PropsTable: (it) => (
    <PropsTable label="Props" rows={[{ name: 'a', type: it, default: 'b', description: it }]} />
  ),
  Prose: (it) => <Prose aside={it}>{it}</Prose>,
  SaveBar: (it) => (
    <SaveBar onDiscard={no} onSave={no}>
      {it}
    </SaveBar>
  ),
  Section: (it) => <Section title={it}>{it}</Section>,
  Setting: (it) => (
    <Setting title="Setting" hint={it}>
      {it}
    </Setting>
  ),
  Stats: (it) => <Stats label="Stats" items={[{ label: 'A', value: it }]} />,
  Steps: (it) => (
    <Steps>
      <Step title={it}>{it}</Step>
    </Steps>
  ),
  Switch: (it) => <Switch>{it}</Switch>,
  TableOfContents: (it) => <TableOfContents items={[{ id: 'a', title: it }]} />,
  Tabs: (it) => <Tabs label="Tabs" items={[{ id: 'a', label: 'A', content: it }]} />,
  Toast: (it) => <Toast onClose={no}>{it}</Toast>,
  WindowBar: (it) => (
    <WindowBar tabs={[]} value={null} addLabel="Open">
      {it}
    </WindowBar>
  ),
}

/** What an app writes by itself: every tag that a rule can reach by its name. */
const TAGS = `
  <h1></h1><h2></h2><h3></h3><h4></h4><p><strong></strong><b></b><i></i><em></em><span></span></p>
  <strong></strong><b></b><i></i><span></span><a href="#"></a><button></button><div></div>
  <ul><li><a href="#"></a></li><li><button></button></li></ul>
  <label><input></label><select></select><textarea></textarea><svg><path /><circle /></svg>
`

/** The components of a dialog that opens from there. */
const opened = () => {
  const { container, unmount } = show(
    <Dialog open onClose={no} title="Rename" actions={<Button>Save</Button>}>
      <Field label="Name" hint="Short" error="Too long" />
      <Setting title="Public" hint="On the site">
        <Switch bare>Public</Switch>
      </Setting>
      <Section title="More">Nothing</Section>
    </Dialog>,
  )
  // Closed: what a component says out loud goes to the dialog that is open.
  const html = container.innerHTML.replace(' open=""', '')
  unmount()
  return html
}

/** What a component gives on purpose to what the app writes in it. */
const WANTED = new Set([
  // A strong word is as bold as the title.
  '.ih-notice strong',
  // Without a `title`, the page has the one that the app writes.
  ':is(.ih-page h1, .ih-page__title > h2)',
  // The details of an item: the names are gray, the values are not.
  '.ih-drawer .ih-set__text',
])

const rules = readRules(componentsCss())
  .map(({ selector }) => selector)
  // The first are no element of the page. The others weigh nothing: a class of the app wins.
  .filter((selector) => !selector.includes('::') && !selector.startsWith(':where('))

/** The rules that reach what is written in a place. As text: any tag can then go anywhere. */
const reaching = (place: (it: React.ReactNode) => React.ReactNode, html: string) => {
  const { container, unmount } = show(
    place(<span data-own="" dangerouslySetInnerHTML={{ __html: html }} />),
  )
  const own = [...container.querySelectorAll('[data-own] *')]
  expect(own).not.toEqual([])
  const reached = rules.filter((selector) => own.some((element) => element.matches(selector)))
  unmount()
  return reached
}

test.each(Object.entries(PLACES))('%s: its style stops at what it writes itself', (_, place) => {
  for (const html of [TAGS, opened()]) {
    const expected = new Set([...WANTED, ...reaching((it) => it, html)])
    expect(reaching(place, html).filter((selector) => !expected.has(selector))).toEqual([])
  }
})

test('Prose: gives a look to the bare tags it holds, never to what is in a component', () => {
  const text = (
    <>
      <h2>Limits</h2>
      <h3>To have more</h3>
      <p>
        <img alt="" />
      </p>
      <ul>
        <li>One</li>
      </ul>
      <ol>
        <li>Two</li>
      </ol>
      <blockquote>Three</blockquote>
      <hr />
      <pre>four</pre>
      <table>
        <tbody>
          <tr>
            <td>Five</td>
          </tr>
        </tbody>
      </table>
    </>
  )
  const ofProse = readRules(componentsCss())
    .map(({ selector }) => selector)
    .filter((selector) => selector.includes('.ih-prose >') && !selector.includes('::'))
  /** The tags of this text that have their look from Prose. */
  const dressed = (node: React.ReactNode) => {
    const { container, unmount } = show(<Prose>{node}</Prose>)
    const tags = [...container.querySelectorAll('.ih-prose :is(p, h2) ~ *, .ih-prose img, h2')]
      .filter((element) => ofProse.some((selector) => element.matches(selector)))
      .map(({ localName }) => localName)
    unmount()
    return tags.toSorted()
  }
  const every = ['blockquote', 'h2', 'h3', 'hr', 'img', 'ol', 'p', 'pre', 'table', 'ul']
  expect(dressed(text)).toEqual(every)
  expect(dressed(<Box title="Plans">{text}</Box>)).toEqual([])
  expect(dressed(<Callout>{text}</Callout>)).toEqual([])
  expect(dressed(<Preview label="Limits">{text}</Preview>)).toEqual([])
})

test('An icon is a word of the line in a text, and a block of its own elsewhere', () => {
  const { container } = show(
    <>
      <p>
        <a href="#b">
          The logs <Icon name="external" />
        </a>
        <Icon name="check" />
      </p>
      <div>
        <Icon name="check" />
      </div>
    </>,
  )
  const drawn = readRules(componentsCss()).filter(({ selector }) => selector.includes('.ih-icon'))
  const displays = [...container.querySelectorAll('.ih-icon')].map((icon) =>
    drawn
      .filter(({ selector }) => icon.matches(selector))
      .flatMap(({ declarations }) => declarations)
      .findLast(([property]) => property === 'display'),
  )
  expect(displays.map((found) => found?.[1])).toEqual(['inline-block', 'inline-block', 'block'])
})
