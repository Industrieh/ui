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
  ActionBar,
  AppBar,
  Board,
  Box,
  Button,
  CommandPalette,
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
  RadioGroup,
  SaveBar,
  ScreenBar,
  Section,
  Setting,
  SortableList,
  Stats,
  Switch,
  Table,
  Tabs,
  Toast,
} from '../src/index'
import { show } from './show'

const no = () => {}

/** What the styles give to an element: the last rule wins, as they weigh the same here. */
const valueOn = (element: Element, property: string) =>
  readRules(componentsCss())
    .filter(({ selector }) => !selector.includes('::') && element.matches(selector))
    .flatMap(({ declarations }) => declarations)
    .findLast(([name]) => name === property)?.[1]

/** Every component that takes content from the app, with this content in each of its places. */
const PLACES: Record<string, (it: React.ReactNode) => React.ReactNode> = {
  Accordion: (it) => (
    <Accordion
      defaultValue="a"
      items={[{ id: 'a', title: it, detail: it, aside: it, content: it }]}
    />
  ),
  ActionBar: (it) => <ActionBar action={it}>{it}</ActionBar>,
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
  'Box that opens and closes': (it) => (
    <Box collapsible defaultOpen title={it} aside={it} summary={it} footer={it}>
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
  'Dialog form': (it) => (
    <Dialog inline open onClose={no} onSubmit={no} title="Dialog" actions={it}>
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
  'ListRow that opens': (it) => (
    <ListRow title={it} detail={it} aside={it}>
      {it}
    </ListRow>
  ),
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
  RadioGroup: (it) => (
    <RadioGroup label="Radios" options={[{ value: 'a', label: 'A', detail: it, aside: it }]} />
  ),
  SaveBar: (it) => (
    <SaveBar onDiscard={no} onSave={no}>
      {it}
    </SaveBar>
  ),
  ScreenBar: (it) => (
    <ScreenBar title="Screen" aside={it}>
      {it}
    </ScreenBar>
  ),
  Section: (it) => <Section title={it}>{it}</Section>,
  'Section that opens and closes': (it) => (
    <Section collapsible title={it} summary={it}>
      {it}
    </Section>
  ),
  Setting: (it) => (
    <Setting title="Setting" hint={it}>
      {it}
    </Setting>
  ),
  SortableList: (it) => (
    <SortableList label="List" onReorder={no} items={[{ id: 'a', title: 'A', detail: it }]} />
  ),
  Stats: (it) => <Stats label="Stats" items={[{ label: 'A', value: it }]} />,
  'Stats plain': (it) => (
    <Stats label="Stats" variant="plain" items={[{ label: 'A', value: it }]} />
  ),
  Steps: (it) => (
    <Steps>
      <Step title={it}>{it}</Step>
    </Steps>
  ),
  Switch: (it) => <Switch>{it}</Switch>,
  TableOfContents: (it) => <TableOfContents items={[{ id: 'a', title: it }]} />,
  Table: (it) => (
    <Table label="Table">
      <tbody>
        <tr>
          <td>{it}</td>
        </tr>
      </tbody>
    </Table>
  ),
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

/** The rules that Prose has for the tags of the app. */
const ofProse = readRules(componentsCss()).filter(
  ({ selector }) => selector.includes('.ih-prose >') && !selector.includes('::'),
)

/** The tags of this text that have their look from Prose. */
const dressed = (node: React.ReactNode) => {
  const { container, unmount } = show(<Prose>{node}</Prose>)
  const tags = [...container.querySelectorAll('.ih-prose :is(p, h2) ~ *, .ih-prose img, h2')]
    .filter((element) => ofProse.some(({ selector }) => element.matches(selector)))
    .map(({ localName }) => localName)
  unmount()
  return tags.toSorted()
}

/** What Markdown puts anywhere in a text. */
const TEXT = (
  <>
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

test('Prose: gives a look to the bare tags it holds, never to what is in a component', () => {
  const text = (
    <>
      <h2>Limits</h2>
      <h3>To have more</h3>
      {TEXT}
      <hr />
    </>
  )
  const every = ['blockquote', 'h2', 'h3', 'hr', 'img', 'ol', 'p', 'pre', 'table', 'ul']
  expect(dressed(text)).toEqual(every)
  expect(dressed(<Box title="Plans">{text}</Box>)).toEqual([])
  expect(dressed(<Preview label="Limits">{text}</Preview>)).toEqual([])
  // These two hold a text to read, with the same look.
  expect(dressed(<Callout>{text}</Callout>)).toEqual(every)
  expect(dressed(<Step title="Choose">{text}</Step>)).toEqual(every)
})

/** What Prose gives to each of these tags, but for what depends on the room they have. */
const looksOf = (node: React.ReactNode) => {
  const { container, unmount } = show(<Prose>{node}</Prose>)
  const looks = ['img', 'p ~ ul', 'p ~ ol', 'p ~ blockquote', 'pre', 'table', 'td'].map((tag) => {
    const element = container.querySelector(tag)!
    const given = ofProse
      .filter(({ selector }) => element.matches(selector))
      .flatMap(({ declarations }) => declarations)
      .filter(([property]) => !/^(margin|max-width|line-height)/.test(property))
    return [tag, Object.fromEntries(given)]
  })
  unmount()
  return looks
}

test('Prose: a tag has the same look in a list and in a quote', () => {
  const wanted = looksOf(TEXT)
  const list = (
    <ol>
      <li>{TEXT}</li>
    </ol>
  )
  expect(looksOf(list)).toEqual(wanted)
  expect(looksOf(<blockquote>{TEXT}</blockquote>)).toEqual(wanted)
  const deep = (
    <ul>
      <li>{list}</li>
    </ul>
  )
  expect(looksOf(deep)).toEqual(wanted)
})

test('Prose: a component in one of its lists keeps its own look', () => {
  const items = ['a', 'b'].map((id) => ({ id, title: id, content: id }))
  const { container } = show(
    <Prose>
      <ol>
        <li>
          Open one:
          <Accordion items={items} defaultValue="a" />
        </li>
      </ol>
    </Prose>,
  )
  const own = [...container.querySelectorAll('.ih-accordion *')]
  expect(own).not.toEqual([])
  expect(
    ofProse.filter(({ selector }) => own.some((element) => element.matches(selector))),
  ).toEqual([])
})

test('CommandPalette: an item without a group is set apart from the group above it', () => {
  const items = [{ label: 'shop', group: 'Projects' }, { label: 'Log out' }]
  const { getByRole } = show(<CommandPalette label="Search" open items={items} />)
  const isApart = (name: string) =>
    readRules(componentsCss()).some(
      ({ selector, declarations }) =>
        selector.endsWith('.ih-option') &&
        getByRole('option', { name }).matches(selector) &&
        declarations.some(([property]) => property === 'margin-top'),
    )
  expect(['shop', 'Log out'].map(isApart)).toEqual([false, true])
})

test.each([
  ['a page', undefined],
  ['a wide page', true],
])('The bars around it: as wide as %s between them', (_, wide) => {
  const { container } = show(
    <>
      <AppBar name="shop" />
      <ScreenBar title="Board" />
      <Page title="Board" wide={wide}>
        Tickets
      </Page>
      <ActionBar action="Next" />
      <Footer>MIT</Footer>
    </>,
  )
  const given = (selector: string, property: string) =>
    valueOn(container.querySelector(selector)!, property)
  // Without one of its own, a bar takes the width of any page.
  const ofPage = given('.ih-page', 'max-width')
  for (const bar of ['.ih-appbar', '.ih-screenbar', '.ih-actionbar', '.ih-footer']) {
    expect(given(bar, '--ih-aside')).toContain('var(--ih-page-width)')
    expect(given(bar, '--ih-page-width') ?? 'var(--ih-page-width)').toBe(ofPage!)
  }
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
  const displays = [...container.querySelectorAll('.ih-icon')].map((icon) =>
    valueOn(icon, 'display'),
  )
  expect(displays).toEqual(['inline-block', 'inline-block', 'block'])
})
