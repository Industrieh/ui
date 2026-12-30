import { fireEvent, screen } from '@testing-library/react'
import type * as React from 'react'
import { describe, expect, test } from 'vitest'

import { componentsCss } from '../../ui-styles/scripts/components.ts'
import { Launch, WindowBar } from '../src/desktop'
import {
  Callout,
  Code,
  CodeBlock,
  Heading,
  Pager,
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
  Avatar,
  Board,
  type BoardCard,
  Box,
  Button,
  Checkbox,
  Combobox,
  CommandPalette,
  Counter,
  DateField,
  Dial,
  Dialog,
  Drawer,
  EmptyState,
  Explain,
  Field,
  Figure,
  Filters,
  Footer,
  HealthBars,
  Horizon,
  Icon,
  type IconName,
  Identity,
  Kbd,
  Link,
  ListRow,
  Logo,
  Menu,
  Notice,
  Page,
  Progress,
  RadioGroup,
  SaveBar,
  ScreenBar,
  Section,
  Segmented,
  Select,
  Setting,
  SideNav,
  Slider,
  SortableList,
  Stats,
  Status,
  StepNav,
  Stepper,
  SubNav,
  Switch,
  TabBar,
  Table,
  Tabs,
  Tag,
  Tier,
  Timeline,
  Toast,
  type Tone,
  Tree,
  type TreeNode,
} from '../src/index'
import { toneIcon } from '../src/lib/tone'
import { show } from './show'

/*
 * What an app gives to a component is on the page, once, in the order of the design. A prop that is
 * no longer shown, or a class without a style, fails here.
 */

const no = () => {}

/** What is written, in the order of the page. An icon, or a whole drawing, is a `*`. */
const read = (element: Element): string =>
  [...element.childNodes]
    .map((child) => {
      if (child instanceof SVGElement) return '*'
      // React Aria hides one in the page, for the browser to fill it.
      if (child instanceof HTMLSelectElement) return ''
      // The space before a unit is not a plain one.
      return child instanceof Element ? read(child) : child.textContent!.trim().replace(/\s/g, ' ')
    })
    .filter(Boolean)
    .join(' ')

interface Written {
  name: string
  /** With everything it can show, each thing under the name of its prop. */
  component: React.ReactNode
  written: string
}

const WRITTEN: Written[] = [
  {
    name: 'ActionBar',
    component: (
      <ActionBar onBack={no} backLabel="back" action={<Button>action</Button>}>
        children
      </ActionBar>
    ),
    written: '* back children action',
  },
  {
    name: 'Accordion',
    component: (
      <Accordion
        defaultValue="a"
        items={[
          { id: 'a', title: 'title', aside: 'aside', detail: 'detail', content: 'content' },
          { id: 'b', title: 'closed', content: 'not there' },
        ]}
      />
    ),
    written: 'title aside * detail content closed *',
  },
  {
    name: 'AppBar',
    component: (
      <AppBar name="name" nav={[{ label: 'page', icon: 'search', count: 3, href: '/' }]}>
        children
      </AppBar>
    ),
    written: 'Skip to the content * name children * page 3',
  },
  {
    name: 'AppBar, compact',
    component: (
      <AppBar name="name" compact nav={[{ label: 'page', href: '/' }]}>
        children
      </AppBar>
    ),
    written: 'page children',
  },
  { name: 'Avatar', component: <Avatar name="Ada King Lovelace" />, written: 'AK' },
  { name: 'Avatar of nobody', component: <Avatar />, written: '' },
  {
    name: 'Board',
    component: (
      <Board
        label="label"
        empty="empty"
        columns={[
          { id: 'a', label: 'first', aside: 'aside' },
          { id: 'b', label: 'second' },
        ]}
        cards={[
          {
            id: '1',
            column: 'a',
            icon: 'search',
            code: 'code',
            aside: 'end',
            title: 'title',
            who: 'Ada',
            note: 'note',
          },
          { id: '2', column: 'a', title: 'bare' },
        ]}
      />
    ),
    written: '* first 2 aside * code end title A note bare * second 0 empty',
  },
  {
    name: 'Box',
    component: (
      <Box title="title" count="count" aside="aside" footer="footer">
        children
      </Box>
    ),
    written: 'title count aside children footer',
  },
  {
    // The style, or the browser, hides either the summary or the rest.
    name: 'Box, that opens and closes',
    component: (
      <Box
        collapsible
        title="title"
        count="count"
        summary="summary"
        summaryTone="warn"
        aside="aside"
      >
        children
      </Box>
    ),
    written: 'title count aside * * summary children',
  },
  { name: 'Button', component: <Button icon="plus">children</Button>, written: '* children' },
  {
    name: 'Button, a link',
    component: (
      <Button href="/" icon="plus">
        children
      </Button>
    ),
    written: '* children',
  },
  { name: 'Checkbox', component: <Checkbox label="label" />, written: 'label' },
  {
    name: 'Checkbox, its label hidden',
    component: <Checkbox label="label" hideLabel />,
    written: '',
  },
  {
    name: 'Callout',
    component: <Callout title="title">children</Callout>,
    written: '* title children',
  },
  { name: 'Code', component: <Code>children</Code>, written: 'children' },
  {
    name: 'CodeBlock',
    component: <CodeBlock title="title" code={'\n\n  code\nend\n'} />,
    written: 'title * Copy code end',
  },
  {
    name: 'Combobox',
    component: <Combobox label="label" hint="hint" options={['a']} />,
    written: 'label * hint',
  },
  {
    name: 'CommandPalette',
    component: <CommandPalette label="label" items={[{ label: 'closed' }]} />,
    written: '* label Ctrl K',
  },
  {
    name: 'CommandPalette, open',
    component: (
      <CommandPalette
        label="label"
        open
        items={[{ label: 'item', detail: 'detail', group: 'group', icon: 'file', shortcut: 'n' }]}
      />
    ),
    written: '* label Ctrl K * * group * item detail n',
  },
  { name: 'Counter', component: <Counter>children</Counter>, written: 'children' },
  {
    name: 'DateField',
    component: <DateField label="label" hint="hint" defaultValue="2026-12-31" />,
    written: 'label 31 / 12 / 2026 * hint',
  },
  {
    name: 'Dial',
    component: <Dial label="label" unit="km" defaultValue={40} />,
    written: '* 40 km * *',
  },
  {
    name: 'Dial, without buttons',
    component: <Dial label="label" defaultValue={40} buttons={false} />,
    written: '* 40',
  },
  {
    name: 'Dialog',
    component: (
      <Dialog inline open onClose={no} title="title" actions={<Button>actions</Button>}>
        children
      </Dialog>
    ),
    written: 'title * children actions',
  },
  {
    name: 'Dialog, a form',
    component: (
      <Dialog
        inline
        open
        onClose={no}
        onSubmit={no}
        title="title"
        actions={<Button type="submit">actions</Button>}
      >
        children
      </Dialog>
    ),
    written: 'title * children actions',
  },
  {
    name: 'Drawer',
    component: (
      <Drawer inline open onClose={no} title="title" footer="footer">
        children
      </Drawer>
    ),
    written: 'title * children footer',
  },
  {
    name: 'EmptyState',
    component: (
      <EmptyState title="title" action={<Button>action</Button>}>
        children
      </EmptyState>
    ),
    written: 'title children action',
  },
  { name: 'Explain', component: <Explain label="label" text="closed" />, written: '*' },
  {
    name: 'Explain, on a word',
    component: <Explain text="closed">children</Explain>,
    written: 'children',
  },
  {
    name: 'Field',
    component: <Field label="label" icon="search" shortcut="/" hint="hint" />,
    written: 'label * / hint',
  },
  {
    name: 'Field, in error',
    component: <Field label="label" hint="hint" error="error" />,
    written: 'label * error',
  },
  {
    name: 'Figure',
    component: <Figure value={1234} label="label" trend="trend" />,
    written: '1,234 label trend',
  },
  {
    name: 'Figure, of words',
    component: <Figure value="4 days" label="label" />,
    written: '4 days label',
  },
  {
    name: 'Footer',
    component: <Footer links={[{ label: 'link', href: '/a' }]}>children</Footer>,
    written: 'children link',
  },
  {
    name: 'Filters',
    component: <Filters label="label" options={[{ value: 'a', label: 'option', tone: 'ok' }]} />,
    written: '* option',
  },
  {
    name: 'Horizon',
    component: (
      <Horizon
        unit="visits"
        data={[
          { label: 'Mon', value: 1200 },
          { label: 'Tue', value: 800 },
        ]}
      />
    ),
    // Twice: for a wide screen, then for a narrow one. The style shows one of them.
    written: '* 1,200 Mon Tue * 1,200 Mon Tue',
  },
  { name: 'Identity', component: <Identity color={1}>children</Identity>, written: 'children' },
  { name: 'Kbd', component: <Kbd>children</Kbd>, written: 'children' },
  {
    name: 'Launch',
    component: (
      <Launch title="title" text="text" tone="danger" points={['point', 'other']}>
        children
      </Launch>
    ),
    written: '* title text children * point',
  },
  { name: 'Link', component: <Link href="/">children</Link>, written: 'children' },
  {
    name: 'ListRow',
    component: <ListRow icon="branch" title="title" tags="tags" detail="detail" aside="aside" />,
    written: '* title tags detail aside',
  },
  {
    name: 'ListRow, that opens',
    component: (
      <ListRow title="title" detail="detail" aside="aside">
        children
      </ListRow>
    ),
    written: 'title detail aside * children',
  },
  {
    name: 'ListRow, a button',
    component: <ListRow title="title" detail="detail" aside="aside" onSelect={no} />,
    written: 'title detail aside',
  },
  {
    name: 'ListRow, a link with a state',
    component: <ListRow tone="ok" title="title" href="/" />,
    written: '* title',
  },
  {
    name: 'Menu',
    component: (
      <Menu label="label" items={[]}>
        children
      </Menu>
    ),
    written: '* children',
  },
  {
    name: 'Notice',
    component: (
      <Notice title="title" action={<Button>action</Button>}>
        children
      </Notice>
    ),
    written: '* title children action',
  },
  {
    name: 'Page',
    component: (
      <Page title="title" note="note" action="action">
        children
      </Page>
    ),
    written: 'title note action children',
  },
  {
    name: 'Pager',
    component: (
      <Pager previous={{ title: 'before', href: '/a' }} next={{ title: 'after', href: '/b' }} />
    ),
    written: '* before after *',
  },
  {
    name: 'Preview',
    component: (
      <Preview label="label" title="title" code="code" caption="caption">
        children
      </Preview>
    ),
    written: 'children title * Copy code caption',
  },
  {
    name: 'Preview, with tabs',
    component: (
      <Preview label="label" title="title" code="not there" caption="caption" tabs>
        children
      </Preview>
    ),
    written: 'Preview Code children caption',
  },
  {
    name: 'PropsTable',
    component: (
      <PropsTable
        label="label"
        rows={[
          {
            name: 'name',
            type: 'type',
            required: true,
            tag: 'tag',
            default: 'default',
            description: 'description',
          },
          { name: 'other', type: "'a' | 'b'", description: 'description' },
        ]}
      />
    ),
    // "Default" is written again in the row, for a narrow place.
    written:
      "Name Type Default Description name required tag type Default: default description other 'a' | 'b' description",
  },
  {
    name: 'Prose',
    component: (
      <Prose aside="aside">
        <Heading id="a">title</Heading>
        children
      </Prose>
    ),
    written: 'aside title # children',
  },
  {
    name: 'RadioGroup',
    component: (
      <RadioGroup
        label="label"
        options={[
          { value: 'a', label: 'option', detail: 'detail', aside: 'aside' },
          { value: 'b', label: 'other', detail: 'detail', aside: 'aside', disabled: 'disabled' },
        ]}
      />
    ),
    written: 'label option detail aside other detail disabled aside',
  },
  {
    name: 'RadioGroup, its label hidden',
    component: <RadioGroup label="label" hideLabel options={[{ value: 'a', label: 'option' }]} />,
    written: 'option',
  },
  {
    name: 'SaveBar',
    component: (
      <SaveBar onDiscard={no} onSave={no} discardLabel="discard" saveLabel="save">
        children
      </SaveBar>
    ),
    written: 'children discard save',
  },
  {
    name: 'ScreenBar',
    component: (
      <ScreenBar title="title" onBack={no} onClose={no} aside="aside">
        children
      </ScreenBar>
    ),
    written: '* title aside * children',
  },
  {
    name: 'Section',
    component: <Section title="title">children</Section>,
    written: 'title children',
  },
  {
    name: 'Section, that opens and closes',
    component: (
      <Section collapsible title="title" summary="summary">
        children
      </Section>
    ),
    written: 'title * summary children',
  },
  {
    name: 'Segmented',
    component: <Segmented label="label" options={[{ value: 'a', label: 'option', count: 3 }]} />,
    written: 'option 3',
  },
  {
    name: 'Segmented, that is off',
    component: (
      <Segmented
        label="label"
        disabled="disabled"
        options={[{ value: 'a', label: 'option', icon: 'chart' }]}
      />
    ),
    written: '* option disabled',
  },
  {
    name: 'Select',
    component: (
      <Select
        label="label"
        defaultValue="a"
        options={[{ value: 'a', label: 'option', icon: 'search' }]}
      />
    ),
    // The icon of the choice, its check mark, which the style only shows in the list, and the arrow.
    written: 'label * option * *',
  },
  {
    name: 'Select, nothing chosen',
    component: <Select label="label" options={['a']} placeholder="placeholder" />,
    written: 'label placeholder *',
  },
  {
    name: 'Setting',
    component: (
      <Setting title="title" hint="hint">
        children
      </Setting>
    ),
    written: 'title hint children',
  },
  {
    name: 'Setting, that is off',
    component: (
      <Setting title="title" hint="hint" disabled="disabled">
        children
      </Setting>
    ),
    written: 'title hint disabled children',
  },
  {
    name: 'SortableList',
    component: (
      <SortableList
        label="label"
        onReorder={no}
        items={[
          { id: 'a', title: 'title', detail: 'detail' },
          { id: 'b', title: 'other' },
        ]}
      />
    ),
    written: '* 1 title detail * * * 2 other * *',
  },
  {
    // There is nothing to put in order.
    name: 'SortableList of one row',
    component: <SortableList label="label" onReorder={no} items={[{ id: 'a', title: 'title' }]} />,
    written: '1 title',
  },
  {
    name: 'SubNav',
    component: <SubNav label="label" items={[{ label: 'page', count: 3, href: '/' }]} />,
    written: 'page 3',
  },
  {
    name: 'Switch, that is off',
    component: <Switch disabled="disabled">children</Switch>,
    written: 'children disabled',
  },
  {
    name: 'TabBar',
    component: <TabBar items={[{ label: 'page', icon: 'home', count: 3, href: '/' }]} />,
    written: '* page 3',
  },
  {
    name: 'SideNav',
    component: (
      <SideNav
        label="label"
        value="a"
        groups={[{ title: 'title', items: [{ id: 'a', label: 'page', value: 'value' }] }]}
      />
    ),
    // The button of the box, for a phone, then the list.
    written: '* page , label * title page value',
  },
  {
    name: 'Slider',
    component: <Slider label="label" unit="%" defaultValue={40} />,
    written: 'label 40%',
  },
  {
    name: 'Stats',
    component: <Stats label="label" items={[{ label: 'late', value: 3 }]} />,
    written: '* late 3',
  },
  {
    name: 'Stats, plain',
    component: (
      <Stats
        label="label"
        variant="plain"
        items={[
          { label: 'cores', value: 1024 },
          { label: 'disk', value: '91%', tone: 'warn', icon: 'search' },
        ]}
      />
    ),
    // The word that goes with the color is for screen readers.
    written: 'cores 1,024 * disk 91% , To check',
  },
  { name: 'Status', component: <Status tone="ok">children</Status>, written: '* children' },
  {
    name: 'Stepper',
    component: <Stepper label="label" unit="kg" defaultValue={2} />,
    written: '* 2 kg *',
  },
  {
    name: 'Stepper, with a way back',
    component: <Stepper label="label" defaultValue={2} reset={1} />,
    written: '* 2 * *',
  },
  {
    name: 'StepNav',
    component: (
      <StepNav label="label" items={[{ label: 'first', done: true }, { label: 'next' }]} />
    ),
    written: '* first , done next',
  },
  {
    name: 'Steps',
    component: (
      <Steps>
        <Step title="title">children</Step>
        <Step title="next" id="a" />
      </Steps>
    ),
    // The numbers come from the style.
    written: 'title children next #',
  },
  { name: 'Switch', component: <Switch>children</Switch>, written: 'children' },
  {
    name: 'Tabs',
    component: (
      <Tabs
        label="label"
        items={[
          { id: 'a', label: 'tab', icon: 'search', count: 3, content: 'content' },
          { id: 'b', label: 'other', content: 'not there' },
        ]}
      />
    ),
    written: '* tab 3 other content',
  },
  {
    name: 'TableOfContents',
    component: (
      <TableOfContents
        label="label"
        items={[
          { id: 'a', title: 'title' },
          { id: 'b', title: 'part', level: 3 },
        ]}
      />
    ),
    // Its name twice: above the list in a column, on the button of the box elsewhere.
    written: 'label * label title part',
  },
  { name: 'Tag', component: <Tag>children</Tag>, written: 'children' },
  {
    name: 'Tier',
    component: (
      <Tier value={1} max={3} label="label">
        children
      </Tier>
    ),
    written: 'children',
  },
  {
    name: 'Timeline',
    component: (
      <Timeline
        label="label"
        today={0}
        caption="caption"
        days={[
          { label: '24', value: 0 },
          { label: '25', value: 0 },
        ]}
      />
    ),
    // Twice, like Horizon.
    written: '* caption 24 25 * caption 24 25',
  },
  {
    name: 'Toast',
    component: (
      <Toast onClose={no} action={{ label: 'action', onSelect: no }}>
        children
      </Toast>
    ),
    written: '* children action *',
  },
  {
    name: 'Table',
    component: (
      <Table label="label">
        <tbody>
          <tr>
            <td>children</td>
          </tr>
        </tbody>
      </Table>
    ),
    written: 'children',
  },
  {
    name: 'Tree',
    component: (
      <Tree
        label="label"
        columns={['column', 'next']}
        nodes={[
          { id: 'a', parent: null, column: 0, prefix: 'main/', title: 'root' },
          {
            id: 'b',
            parent: 'a',
            column: 1,
            icon: 'branch',
            prefix: 'prefix/',
            title: 'title',
            tag: 'tag',
            detail: 'detail',
            aside: 'aside',
          },
        ]}
      />
    ),
    written:
      'column 1 next 1 * main/ root * prefix/ title tag detail aside , attached to main/ root',
  },
  {
    name: 'WindowBar',
    component: (
      <WindowBar
        value={null}
        addLabel="add"
        onClose={no}
        tabs={[
          { id: 'a', label: 'busy', state: 'busy' },
          { id: 'b', label: 'failed', state: 'error' },
        ]}
      >
        children
      </WindowBar>
    ),
    written: 'Skip to the content * * busy * * failed * * add children',
  },
]

/** A Board with one card, and a Tree with one object: this and a title. */
const card = (content: Partial<BoardCard> = {}) => (
  <Board
    label="x"
    columns={[{ id: 'a', label: 'x' }]}
    cards={[{ id: '1', column: 'a', title: 'x', ...content }]}
  />
)
const object = (content: Partial<TreeNode> = {}) => (
  <Tree
    label="x"
    columns={['x']}
    nodes={[{ id: '1', parent: null, column: 0, title: 'x', ...content }]}
  />
)

interface Drawn {
  /** What is there because of the prop, as a style would find it. */
  adds: string
  component: React.ReactNode
  without: React.ReactNode
}

/** What a prop changes without a word. */
const DRAWN: Drawn[] = [
  {
    adds: '.ih-appbar--sticky',
    component: <AppBar sticky />,
    without: <AppBar />,
  },
  {
    adds: '.ih-folding__summary.ih-warn > .ih-icon',
    component: <Box collapsible title="x" summary="x" summaryTone="warn" />,
    without: <Box collapsible title="x" summary="x" />,
  },
  {
    adds: '.ih-seg--icons',
    component: <Segmented label="x" iconOnPhone options={[]} />,
    without: <Segmented label="x" options={[]} />,
  },
  {
    adds: '.ih-progress--accent',
    component: <Progress label="x" total={1} parts={[{ value: 1, tone: 'accent' }]} />,
    without: <Progress label="x" total={1} parts={[{ value: 1, tone: 'muted' }]} />,
  },
  {
    adds: '.ih-progress > .ih-progress__run',
    component: <Progress label="x" busy />,
    without: <Progress label="x" total={1} parts={[]} />,
  },
  {
    adds: '.ih-palette .ih-spin',
    component: <CommandPalette label="x" open busy items={[]} />,
    without: <CommandPalette label="x" open items={[]} />,
  },
  { adds: '.ih-nav', component: <AppBar nav={[{ label: 'x' }]} />, without: <AppBar nav={[]} /> },
  { adds: '.ih-avatar--none', component: <Avatar />, without: <Avatar name="Ada" /> },
  {
    // Its icon, and its name.
    adds: '.ih-ok + .ih-ok',
    component: <Board label="x" columns={[{ id: 'a', label: 'x', tone: 'ok' }]} cards={[]} />,
    without: <Board label="x" columns={[{ id: 'a', label: 'x' }]} cards={[]} />,
  },
  {
    // Without a tone, the name is not in gray.
    adds: '.ih-board__label:not(.ih-muted, .ih-ok)',
    component: <Board label="x" columns={[{ id: 'a', label: 'x' }]} cards={[]} />,
    without: <Board label="x" columns={[{ id: 'a', label: 'x', tone: 'ok' }]} cards={[]} />,
  },
  { adds: '.ih-card__top', component: card({ code: 'x' }), without: card() },
  { adds: '.ih-card__top', component: card({ icon: 'search' }), without: card() },
  { adds: '.ih-card__top', component: card({ aside: 'x' }), without: card() },
  { adds: '.ih-card__foot', component: card({ who: 'x' }), without: card() },
  { adds: '.ih-card__foot', component: card({ note: 'x' }), without: card() },
  {
    adds: '.ih-card__top > span',
    component: card({ icon: 'search', code: 'x' }),
    without: card({ icon: 'search' }),
  },
  {
    // Nobody yet, which is not the same as nothing.
    adds: '.ih-avatar--none',
    component: card({ note: 'x', who: '' }),
    without: card({ note: 'x' }),
  },
  { adds: '.ih-box__head', component: <Box title="x">x</Box>, without: <Box>x</Box> },
  { adds: '.ih-box__head', component: <Box aside="x">x</Box>, without: <Box>x</Box> },
  { adds: '.ih-box__body--flush', component: <Box flush>x</Box>, without: <Box>x</Box> },
  { adds: '.ih-screen', component: <Box screen>x</Box>, without: <Box>x</Box> },
  {
    adds: '.ih-callout__title',
    component: <Callout title="x">x</Callout>,
    without: <Callout>x</Callout>,
  },
  {
    adds: '.ih-callout.ih-fill-warn > .ih-warn',
    component: <Callout tone="warn">x</Callout>,
    without: <Callout>x</Callout>,
  },
  {
    adds: '.ih-code--bare',
    component: <CodeBlock code="x" bare />,
    without: <CodeBlock code="x" />,
  },
  {
    adds: '.ih-code__head',
    component: <CodeBlock code="x" title="x" />,
    without: <CodeBlock code="x" />,
  },
  {
    adds: '.ih-code__corner button',
    component: <CodeBlock code="x" />,
    without: <CodeBlock code="x" copy={false} />,
  },
  {
    adds: '.ih-code__head button',
    component: <CodeBlock code="x" title="x" />,
    without: <CodeBlock code="x" title="x" copy={false} />,
  },
  {
    adds: '.ih-code__text--wrap .ih-code__keyword.ih-code__word',
    component: <CodeBlock code="x" language="shell" />,
    without: <CodeBlock code="x" />,
  },
  {
    adds: '.ih-inline-code--whole',
    component: <Code>theme.css</Code>,
    without: <Code>import '@industrieh/ui-styles/themes/glass.css'</Code>,
  },
  {
    adds: '.ih-prose-page__aside',
    component: <Prose aside="x">x</Prose>,
    without: <Prose>x</Prose>,
  },
  {
    adds: '.ih-prose > h3[id]',
    component: (
      <Prose>
        <Heading id="a" level={3}>
          x
        </Heading>
      </Prose>
    ),
    without: (
      <Prose>
        <Heading id="a">x</Heading>
      </Prose>
    ),
  },
  {
    adds: '.ih-preview__stage--flush',
    component: (
      <Preview label="x" flush>
        x
      </Preview>
    ),
    without: <Preview label="x">x</Preview>,
  },
  {
    // One frame around the two.
    adds: '.ih-preview__frame > .ih-code--bare',
    component: (
      <Preview label="x" code="x">
        x
      </Preview>
    ),
    without: (
      <Preview label="x" code="x" tabs>
        x
      </Preview>
    ),
  },
  {
    // Without a code, there is nothing to choose.
    adds: '[role=tablist]',
    component: (
      <Preview label="x" code="x" tabs>
        x
      </Preview>
    ),
    without: (
      <Preview label="x" tabs>
        x
      </Preview>
    ),
  },
  {
    adds: 'li > .ih-prose > h2.ih-step__title',
    component: <Step title="x" level={2} />,
    without: <Step title="x" />,
  },
  {
    adds: '.ih-step__title[id] > .ih-anchor',
    component: <Step title="x" id="a" />,
    without: <Step title="x" />,
  },
  {
    adds: '.ih-props--four',
    component: (
      <PropsTable label="x" rows={[{ name: 'x', type: 'x', default: 'x', description: 'x' }]} />
    ),
    without: <PropsTable label="x" rows={[{ name: 'x', type: 'x', description: 'x' }]} />,
  },
  {
    adds: '.ih-toc__item--part',
    component: <TableOfContents items={[{ id: 'a', title: 'x', level: 3 }]} />,
    without: <TableOfContents items={[{ id: 'a', title: 'x', level: 2 }]} />,
  },
  { adds: '.ih-btn--busy', component: <Button busy>x</Button>, without: <Button>x</Button> },
  {
    adds: '.ih-btn--icon',
    component: <Button icon="plus">x</Button>,
    without: <Button icon="plus" label="x" />,
  },
  {
    adds: '.ih-btn--small',
    component: <Button size="small">x</Button>,
    without: <Button>x</Button>,
  },
  {
    adds: '.ih-btn--square',
    component: <Button icon="plus" label="x" />,
    without: <Button icon="plus">x</Button>,
  },
  {
    adds: '.ih-field--error',
    component: <Combobox label="x" options={[]} error="x" />,
    without: <Combobox label="x" options={[]} />,
  },
  {
    adds: '.ih-dial__text > span',
    component: <Dial label="x" unit="x" />,
    without: <Dial label="x" />,
  },
  {
    adds: '.ih-drawer--inline',
    component: (
      <Drawer open inline onClose={no} title="x">
        x
      </Drawer>
    ),
    without: (
      <Drawer open onClose={no} title="x">
        x
      </Drawer>
    ),
  },
  {
    adds: '.ih-field--error',
    component: <DateField label="x" error="x" />,
    without: <DateField label="x" />,
  },
  {
    adds: '.ih-field--error',
    component: <Field label="x" error="x" />,
    without: <Field label="x" />,
  },
  { adds: 'kbd', component: <Field label="x" shortcut="x" />, without: <Field label="x" /> },
  { adds: '.ih-launch__moon', component: <Launch title="x" busy />, without: <Launch title="x" /> },
  { adds: '.ih-launch__moon', component: <Launch title="x" drop />, without: <Launch title="x" /> },
  {
    adds: '.ih-launch__moon--busy',
    component: <Launch title="x" busy points={['a']} />,
    without: <Launch title="x" points={['a']} />,
  },
  {
    adds: '.ih-launch__moon--point',
    component: <Launch title="x" points={['a']} />,
    without: <Launch title="x" busy points={['a']} />,
  },
  {
    adds: '.ih-launch--drop',
    component: <Launch title="x" drop />,
    without: <Launch title="x" />,
  },
  {
    adds: '.ih-ok',
    component: <ListRow title="x" tone="ok" />,
    without: <ListRow title="x" icon="branch" />,
  },
  {
    adds: '.ih-row--compact',
    component: <ListRow title="x" />,
    without: <ListRow title="x" detail="x" />,
  },
  {
    adds: '.ih-row--plain',
    component: <ListRow title="x" />,
    without: <ListRow title="x" tone="ok" />,
  },
  {
    adds: '.ih-row__button',
    component: <ListRow title="x" onSelect={no} />,
    without: <ListRow title="x" href="/" onSelect={no} />,
  },
  {
    adds: '.ih-row--on',
    component: <ListRow title="x" selected />,
    without: <ListRow title="x" />,
  },
  { adds: '.ih-brand', component: <Logo name="x" />, without: <Logo /> },
  {
    adds: '.ih-page--wide',
    component: (
      <Page title="x" wide>
        x
      </Page>
    ),
    without: <Page title="x">x</Page>,
  },
  {
    adds: '.ih-progress--small',
    component: <Progress label="x" total={1} parts={[]} size="small" />,
    without: <Progress label="x" total={1} parts={[]} />,
  },
  {
    adds: '.ih-screenbar__more',
    component: <ScreenBar title="x">x</ScreenBar>,
    without: <ScreenBar title="x" />,
  },
  {
    adds: '.ih-stats--plain b.ih-ok',
    component: <Stats label="x" variant="plain" items={[{ label: 'x', value: 1, tone: 'ok' }]} />,
    without: <Stats label="x" items={[{ label: 'x', value: 1, tone: 'ok' }]} />,
  },
  { adds: '.ih-fill-ok', component: <Tag tone="ok">x</Tag>, without: <Tag>x</Tag> },
  {
    adds: '.ih-toast--inline',
    component: (
      <Toast inline onClose={no}>
        x
      </Toast>
    ),
    without: <Toast onClose={no}>x</Toast>,
  },
  { adds: '.ih-node__name > i', component: object({ prefix: 'x' }), without: object() },
  { adds: '.ih-node__detail', component: object({ detail: 'x' }), without: object() },
  { adds: '.ih-node__detail', component: object({ aside: 'x' }), without: object() },
  {
    // The current project.
    adds: '.ih-wtab--on:first-child',
    component: <WindowBar tabs={[{ id: 'a', label: 'x' }]} value="a" addLabel="x" />,
    without: <WindowBar tabs={[{ id: 'a', label: 'x' }]} value={null} addLabel="x" />,
  },
  {
    // The button that opens one.
    adds: '.ih-wtab--on:last-child',
    component: <WindowBar tabs={[{ id: 'a', label: 'x' }]} value={null} addLabel="x" />,
    without: <WindowBar tabs={[{ id: 'a', label: 'x' }]} value="a" addLabel="x" />,
  },
  {
    adds: '.ih-window__bar--lights',
    component: <WindowBar tabs={[]} value={null} addLabel="x" lights />,
    without: <WindowBar tabs={[]} value={null} addLabel="x" />,
  },
]

interface Look {
  tone: Tone
  icon?: IconName
}

/** What has a tone, and may have an icon of its own. */
const LOOKS: [name: string, draw: (look: Look) => React.ReactNode][] = [
  ['Board', (look) => <Board label="x" columns={[{ id: 'a', label: 'x', ...look }]} cards={[]} />],
  ['Filters', (look) => <Filters label="x" options={[{ value: 'a', label: 'x', ...look }]} />],
  ['ListRow', (look) => <ListRow title="x" {...look} />],
  ['Stats', (look) => <Stats label="x" items={[{ label: 'x', value: 1, ...look }]} />],
  ['Status', (look) => <Status {...look}>x</Status>],
]
/** Its first drawing. */
const drawingIn = (component: React.ReactNode) => {
  const { container, unmount } = show(component)
  const drawing = container.querySelector('svg')!.innerHTML
  unmount()
  return drawing
}

describe('a component', () => {
  test.each(WRITTEN)('writes what it is given: $name', ({ component, written }) => {
    expect(read(show(component).container)).toBe(written)
  })

  test.each(DRAWN)('gets $adds from its prop, and loses it', ({ adds, component, without }) => {
    const drawn = () => document.querySelector(adds) !== null
    const { rerender } = show(component)
    expect(drawn()).toBe(true)
    rerender(without)
    expect(drawn()).toBe(false)
  })

  test.each(LOOKS)('has the icon of its tone, unless it is given one: %s', (_, draw) => {
    expect(drawingIn(draw({ tone: 'ok' }))).toBe(drawingIn(<Icon name={toneIcon.ok} />))
    const own = draw({ tone: 'ok', icon: 'branch' })
    expect(drawingIn(own)).toBe(drawingIn(<Icon name="branch" />))
  })

  test('only has classes that ui-styles knows', () => {
    const styled = new Set(componentsCss().match(/\.ih-[\w-]+/g))
    const classes = [...WRITTEN, ...DRAWN].flatMap(({ component }) => {
      const { container, unmount } = show(component)
      const names = [...container.querySelectorAll('[class]')].flatMap((it) => [...it.classList])
      unmount()
      return names
    })
    const plain = classes.filter((name) => name.startsWith('ih-') && !styled.has(`.${name}`))
    // A secondary button is a button as it comes, and Timeline looks like Horizon.
    expect([...new Set(plain)].toSorted()).toEqual(['ih-btn--secondary', 'ih-timeline'])
  })
})

test('Menu: its list writes what it is given, and says what cannot be undone', () => {
  show(
    <Menu
      label="Actions"
      defaultOpen
      items={[
        { label: 'Open' },
        'separator',
        { label: 'Delete', icon: 'trash', shortcut: '⌫', danger: true },
      ]}
    />,
  )
  const menu = screen.getByRole('menu')
  expect(read(menu)).toBe('Open * Delete ⌫')
  expect([...menu.querySelectorAll('.ih-danger')].map(read)).toEqual(['* Delete ⌫'])
  expect([...menu.querySelectorAll('kbd')].map(read)).toEqual(['⌫'])
})

test('Menu: what is on has a check mark, and a choice has its title', () => {
  show(
    <Menu
      label="Options"
      defaultOpen
      items={[
        { label: 'Live', checked: true },
        { label: 'Sound', checked: false },
        {
          label: 'Language',
          value: 'fr',
          onChange: no,
          options: [
            { value: 'en', label: 'English', icon: 'file' },
            { value: 'fr', label: 'French' },
          ],
        },
      ]}
    />,
  )
  // The style only shows the check mark of what is on.
  expect(read(screen.getByRole('menu'))).toBe('Live * Sound * Language * English * French *')
  const states = ['menuitemcheckbox', 'menuitemradio'].map((role) =>
    screen.getAllByRole(role).map((item) => item.getAttribute('aria-checked')),
  )
  expect(states).toEqual([
    ['true', 'false'],
    ['false', 'true'],
  ])
  expect(screen.getByRole('group', { name: 'Language' })).toBeTruthy()
})

test('Board: the menu of a card has every column, and the arrows that do the same', async () => {
  const columns = ['To do', 'Doing', 'Done'].map((label) => ({ id: label, label }))
  const cards = [{ id: '1', column: 'Doing', title: 'Pay' }]
  show(<Board label="Tickets" columns={columns} cards={cards} onMove={no} />)
  fireEvent.click(screen.getByRole('button', { name: 'Move Pay' }))
  const items = await screen.findAllByRole('menuitem')
  expect(items.map(read)).toEqual(['* To do ←', '* Doing', '* Done →'])
})

/** For each of these elements, whether it has the class of what is lit. */
const lit = (selector: string, className: string) =>
  [...document.querySelectorAll(selector)].map((element) => element.classList.contains(className))

/** How long each of these lines is. Below zero, it goes down. */
const lengthsOf = (selector: string) =>
  [...document.querySelectorAll(selector)].map((line) => {
    const [x1, y1, x2, y2] = line
      .getAttribute('d')!
      .match(/-?[\d.]+/g)!
      .map(Number)
    return Math.sign(y1! - y2!) * Math.hypot(x2! - x1!, y2! - y1!)
  })
/** The same, out of this for the longest one. */
const sharesOf = (selector: string, total: number) => {
  const lengths = lengthsOf(selector)
  return lengths.map((length) => Math.round((length / Math.max(...lengths)) * total))
}

/** How many marks a Dial lights for this value, from the first one. The last of them is longer. */
const marksOf = (value: number) => {
  const { unmount } = show(<Dial label="Volume" value={value} />)
  const marks = lit('.ih-dial__face path', 'ih-dial__on')
  const lengths = lengthsOf('.ih-dial__face path').map(Math.abs)
  unmount()
  expect(marks.indexOf(false)).toBe(value === 100 ? -1 : marks.lastIndexOf(true) + 1)
  expect(lengths.indexOf(Math.max(...lengths))).toBe(marks.lastIndexOf(true))
  return `${marks.filter(Boolean).length} of ${marks.length}`
}

/** The words above each drawing, and where they are. */
const captions = () =>
  [...document.querySelectorAll('.ih-caption')].map(
    ({ outerHTML, parentElement }) => outerHTML + parentElement!.getAttribute('style'),
  )

describe('a drawing', () => {
  test('Horizon: one ray per value, and the selected one is lit', () => {
    const data = [3, 9, 5].map((value, i) => ({ label: `Day ${i}`, value }))
    show(<Horizon unit="visits" selected={2} data={data} />)
    const rays = lit('.ih-horizon__wide .ih-horizon__ray', 'ih-horizon__ray--on')
    expect(rays).toEqual([false, false, true])
    expect(lit('.ih-horizon__wide .ih-horizon__tip', 'ih-horizon__tip--on')).toEqual(rays)
    expect(document.querySelectorAll('.ih-horizon__land + .ih-horizon__line')).toHaveLength(2)
  })

  // The page says so: a ray starts from zero, and two of them can be compared.
  test.each(['wide', 'narrow'])(
    'Horizon and Timeline: a ray is as long as its value, %s',
    (size) => {
      const days = [-3, 0, 2, 4, 8].map((value, i) => ({ label: `Day ${i}`, value }))
      const rays = `.ih-horizon__${size} .ih-horizon__ray`
      const { unmount } = show(<Horizon unit="GB" data={days} />)
      expect(sharesOf(rays, 8)).toEqual([0, 0, 2, 4, 8])
      unmount()
      show(<Timeline label="Sprint" caption="Day 4" today={4} days={days.slice(1)} />)
      expect(sharesOf(rays, 8)).toEqual([2, 4, 8])
    },
  )

  test('Launch: its names go from one side to the other, and one alone is in the middle', () => {
    const { rerender } = show(null)
    const places = [['shop'], ['shop', 'api'], ['api', 'shop']].map((points) => {
      rerender(<Launch title="x" points={points} selected={points.indexOf('shop')} />)
      return screen.getByText('shop').style.getPropertyValue('--ih-x')
    })
    expect(places).toEqual(['50.0cqi', '13.6cqi', '86.4cqi'])
  })

  test('Horizon, Launch and Timeline: a place past the end is the last one', () => {
    const days = [1, 2].map((value) => ({ label: `Day ${value}`, value }))
    const past = (at: number) => (
      <>
        <Horizon unit="GB" data={days} selected={at} />
        <Launch title="x" points={['shop', 'api']} selected={at} />
        <Timeline label="Sprint" caption="Today" days={days} today={at} />
      </>
    )
    const { rerender } = show(past(1))
    const last = captions()
    rerender(past(9))
    expect(captions()).toEqual(last)
  })

  test('Timeline: a ray for a day with something in it and for today, a point for the others', () => {
    const days = [3, 0, 0, 2].map((value, i) => ({ label: `Day ${i}`, value }))
    show(<Timeline label="Sprint" today={1} caption="Day 1" days={days} />)
    const rays = lit('.ih-horizon__wide .ih-horizon__ray', 'ih-horizon__ray--on')
    expect(rays).toEqual([false, true, false])
    const tips = lit('.ih-horizon__wide .ih-horizon__tip', 'ih-horizon__tip--on')
    expect(tips).toEqual([false, true, false, false])
    const names = lit('.ih-horizon__wide .ih-timeline__day', 'ih-timeline__day--on')
    expect(names).toEqual([false, true, false, false])
  })

  test('Dial: its marks are lit up to the value', () => {
    const marks = ['1 of 46', '10 of 46', '24 of 46', '46 of 46']
    expect([0, 20, 50, 100].map(marksOf)).toEqual(marks)
  })

  test('HealthBars: one bar per day, shorter when it went badly', () => {
    show(<HealthBars label="Last days" days={['ok', 'warn', 'danger', 'none']} />)
    const bars = [...document.querySelectorAll('.ih-health rect')]
    expect(bars.map((bar) => bar.getAttribute('class'))).toEqual([
      'ih-health--ok',
      'ih-health--warn',
      'ih-health--danger',
      'ih-health--none',
    ])
    const [ok, warn, danger] = bars.map((bar) => Number(bar.getAttribute('height')))
    expect(ok).toBeGreaterThan(warn!)
    expect(warn).toBeGreaterThan(danger!)
  })
})
