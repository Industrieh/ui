import { describe, expect, test, vi } from 'vitest'

import { type HorizonShape, place } from '../src/components/horizon-parts'
import type { TreeNode } from '../src/components/tree'
import { layOut, lineageOf, linkOf, type TreeLayout, widthOf } from '../src/components/tree-layout'
import { angleOf, line, onCircle } from '../src/lib/geometry'
import { type CodeLanguage, highlight, languageOf } from '../src/lib/highlight'
import { revealFocused } from '../src/lib/in-view'
import { clamp, shareOf, snap, tidy } from '../src/lib/number'
import { inGroups, search, type Searchable } from '../src/lib/search'

import treeCss from '../../ui-styles/src/components/tree.css?raw'

type FocusOn = Parameters<typeof revealFocused>[0]

/* What the components count with: none is drawn here. */

describe('numbers', () => {
  test('clamp: between the two bounds', () => {
    expect([-5, 5, 15].map((value) => clamp(value, 0, 10))).toEqual([0, 5, 10])
  })

  test('shareOf: from 0 to 1, and 0 when the two bounds are the same', () => {
    expect([-10, 0, 25, 50, 80].map((value) => shareOf(value, 0, 50))).toEqual([0, 0, 0.5, 1, 1])
    expect(shareOf(5, 5, 5)).toBe(0)
  })

  test('tidy: without the noise of binary arithmetic', () => {
    expect(0.1 + 0.2).not.toBe(0.3)
    expect(tidy(0.1 + 0.2)).toBe(0.3)
  })

  test('snap: on a step counted from the minimum, never past the maximum', () => {
    // 0, 3, 6, 9: the maximum itself is not on a step.
    expect([-4, 1, 2, 10, 99].map((value) => snap(value, 0, 10, 3))).toEqual([0, 0, 3, 9, 9])
    expect(snap(0.3000001, 0, 1, 0.1)).toBe(0.3)
    // 2, 5, 8.
    expect(snap(4, 2, 10, 3)).toBe(5)
    // 0.7 / 0.1 is a hair under 7: the last step is still there.
    expect(snap(0.7, 0, 0.7, 0.1)).toBe(0.7)
    expect(snap(8, 5, 5, 1)).toBe(5)
  })
})

describe('drawings', () => {
  const center = { x: 100, y: 100 }

  test('an angle starts at the top and turns clockwise', () => {
    const right = onCircle(center, 50, 90)
    expect(line(center, right)).toBe('M100.0 100.0L150.0 100.0')
    expect(angleOf(center, right)).toBeCloseTo(90)
    expect(angleOf(center, onCircle(center, 50, -135))).toBeCloseTo(-135)
  })

  test('the values of a horizon go from one side to the other, around the middle', () => {
    const shape = { width: 200, height: 100, radius: 1000, sky: 50, spread: 5 } as HorizonShape
    const { at, style } = place(shape, 3)
    const [first, middle, last] = [0, 1, 2].map((index) => at(index, 0))
    expect(middle).toEqual({ x: 100, y: 50 })
    expect(style(middle!)).toEqual({ left: '50.0%', '--ih-y': '50.0%' })
    expect(first!.x).toBeLessThan(100)
    // The land goes down on both sides, as much.
    expect(first!.y).toBeGreaterThan(50)
    expect([200 - last!.x, last!.y]).toEqual([expect.closeTo(first!.x), expect.closeTo(first!.y)])
    // The higher the value, the higher on the screen.
    expect(at(1, 20)).toEqual({ x: 100, y: 30 })
    expect(place(shape, 1).at(0, 0)).toEqual(middle)
  })
})

/** How far a box of 100px by 100px scrolls when the focus goes to an item of 20px by 20px in it. */
function scrolledFor(x: number, y: number, { mouse = false, outside = false } = {}) {
  const [box, item] = [document.createElement('div'), document.createElement('button')]
  document.body.append(box, item)
  if (!outside) box.append(item)
  box.getBoundingClientRect = () => new DOMRect(0, 0, 100, 100)
  item.getBoundingClientRect = () => new DOMRect(x, y, 20, 20)
  item.focus()
  // Not `:focus-visible`: jsdom takes every focus for one of the keyboard.
  if (mouse) vi.spyOn(item, 'matches').mockReturnValue(false)
  revealFocused({ currentTarget: box, target: item } as unknown as FocusOn)
  box.remove()
  item.remove()
  return `${box.scrollLeft} ${box.scrollTop}`
}

test('what the keyboard reaches is shown whole, with 24px of what is next to it', () => {
  expect(scrolledFor(40, 40)).toBe('0 0')
  expect([scrolledFor(90, 40), scrolledFor(40, 90)]).toEqual(['34 0', '0 34'])
  expect([scrolledFor(-10, 40), scrolledFor(40, -10)]).toEqual(['-34 0', '0 -34'])
})

test('nothing moves under the mouse, nor for a menu opened from there', () => {
  expect(scrolledFor(90, 40, { mouse: true })).toBe('0 0')
  expect(scrolledFor(90, 40, { outside: true })).toBe('0 0')
})

const node = (id: string, parent: string | null, column: number): TreeNode => ({
  id,
  parent,
  column,
  title: id,
})
const plan = (...nodes: TreeNode[]) => layOut(nodes)
/** Where each node is: `{ main: [0, 44] }`. */
const places = ({ nodes }: TreeLayout) =>
  Object.fromEntries(nodes.map(({ node: { id }, x, y }) => [id, [x, y]]))

describe('the plan of a tree', () => {
  // The component gives its place to a node, and the style its size.
  test('a node is as large in the style as in the plan', () => {
    const { nodes, height } = plan(node('main', null, 0))
    expect(treeCss).toContain(`width: ${widthOf(1)}px;\n  height: ${height - nodes[0]!.y}px;`)
  })

  test('children are one below the other, their parent in the middle', () => {
    const tree = plan(node('main', null, 0), node('a', 'main', 1), node('b', 'main', 1))
    expect(places(tree)).toEqual({ main: [0, 83], a: [218, 44], b: [218, 122] })
    expect(tree.height).toBe(122 + 62)
  })

  test('a child further away goes below the ones of the next column', () => {
    const tree = plan(node('main', null, 0), node('far', 'main', 2), node('near', 'main', 1))
    expect(places(tree)).toEqual({ main: [0, 83], near: [218, 44], far: [436, 122] })
  })

  test('a second tree starts below the first one, a bit further', () => {
    const tree = plan(node('main', null, 0), node('next', null, 0))
    expect(places(tree)).toEqual({ main: [0, 44], next: [0, 138] })
  })

  test('the order is the one of the keyboard: a column, then the next one', () => {
    const { nodes } = plan(
      node('b1', 'b', 2),
      node('a1', 'a', 2),
      node('a', 'main', 1),
      node('b', 'main', 1),
      node('main', null, 0),
    )
    expect(nodes.map((placed) => placed.node.id)).toEqual(['main', 'a', 'b', 'a1', 'b1'])
  })

  test('a node whose parent is not there, or not on its left, is a root', () => {
    const { nodes } = plan(node('lost', 'gone', 1), node('own', 'own', 1), node('back', 'own', 0))
    expect(nodes).toHaveLength(3)
    expect(nodes.every((placed) => placed.parent === undefined)).toBe(true)
  })

  test('nodes that go round in circles are all there, and attached as far as they can', () => {
    const { nodes } = plan(node('a', 'c', 0), node('b', 'a', 1), node('c', 'b', 2))
    expect(nodes.map((placed) => [placed.node.id, placed.parent?.node.id])).toEqual([
      ['a', undefined],
      ['b', 'a'],
      ['c', 'b'],
    ])
  })

  test('a lineage goes up to the root, and down to everything attached', () => {
    const { nodes } = plan(
      node('main', null, 0),
      node('a', 'main', 1),
      node('b', 'main', 1),
      node('a1', 'a', 2),
    )
    const [, a] = nodes
    expect([...lineageOf(a!, nodes)].toSorted()).toEqual(['a', 'a1', 'main'])
  })

  test('a link is straight, or turns twice', () => {
    const { nodes } = plan(node('main', null, 0), node('a', 'main', 1), node('b', 'main', 1))
    expect(nodes.map(linkOf)).toEqual([
      '',
      'M184 114H191Q201 114 201 104V85Q201 75 211 75H218',
      'M184 114H191Q201 114 201 124V143Q201 153 211 153H218',
    ])
    expect(plan(node('main', null, 0), node('a', 'main', 1)).nodes.map(linkOf)[1]).toBe(
      'M184 75H218',
    )
  })

  test('no node at all takes no more room than the names of the columns', () => {
    expect(plan()).toEqual({ nodes: [], height: 28 })
  })
})

/** The kind of a word, the first time it is there. */
const kindOf = (code: string, language: CodeLanguage, text: string) =>
  highlight(code, language)
    .flat()
    .find((word) => word.text === text)?.kind

describe('the words of a code', () => {
  test('each language has its colors', () => {
    const tsx = "import { Box } from 'ui'\nconst a = <Box title={b} /> // c"
    expect(kindOf(tsx, 'typescript', 'import')).toBe('keyword')
    expect(kindOf(tsx, 'typescript', 'ui')).toBe('string')
    expect(kindOf(tsx, 'typescript', 'Box')).toBe('name')
    expect(kindOf(tsx, 'typescript', 'title')).toBe('property')
    expect(kindOf(tsx, 'typescript', '// c')).toBe('comment')
    expect(kindOf('{ "name": true }', 'json', '"name"')).toBe('property')
    expect(kindOf('{ "name": true }', 'json', 'true')).toBe('keyword')
    expect(kindOf("@import 'a';", 'css', 'import')).toBe('keyword')
    expect(kindOf('<body class="a">', 'html', 'body')).toBe('name')
    expect(highlight('const a', 'text')).toEqual([[{ text: 'const a' }]])
  })

  test('of a command, only the program stands out', () => {
    const colored = highlight('# First\n  bun add \\\n  atlas\n\ncd shop', 'shell').map((words) =>
      words.flatMap(({ text, kind }) => (kind ? [`${kind} ${text}`] : [])),
    )
    // The third line is still the command of the second one.
    expect(colored).toEqual([['comment # First'], ['keyword bun'], [], [], ['keyword cd']])
    // Not what it is given before its name.
    const given = highlight('CI=yes PORT=3000 bun run dev', 'shell').flat()
    expect(given.filter(({ kind }) => kind).map(({ text }) => text)).toEqual(['bun'])
  })

  test.each([
    ['typescript', 'const a = `x\n  ${b}`\n\n\t// end'],
    ['json', '{\n  "a": [1, null]\n}'],
    ['css', "@import 'a.css';\n\n.a > b {\n  --x: 1px;\n}"],
    ['html', '<html lang="en">\n  <!-- a -->\n</html>'],
    ['shell', '# a  b\n  bun   add \\\n\tatlas "a  b"'],
    ['text', 'a\n\n  b'],
    ['typescript', ''],
    ['shell', ''],
  ] as const)('put back together, they are the code: %s', (language, code) => {
    const lines = highlight(code, language).map((words) => words.map(({ text }) => text).join(''))
    expect(lines.join('\n')).toBe(code)
  })

  test('the name of a file says its language', () => {
    expect(['a.tsx', 'vite.config.mts', 'a.JSON', 'a.svg', 'setup.sh'].map(languageOf)).toEqual([
      'typescript',
      'typescript',
      'json',
      'html',
      'shell',
    ])
    expect(['a.cjs', 'a.cts', 'a.jsonc', 'a.htm', 'a.bash', 'a.zsh'].map(languageOf)).toEqual([
      'typescript',
      'typescript',
      'json',
      'html',
      'shell',
      'shell',
    ])
    // Colored as TypeScript, it would be wrong.
    expect(languageOf('main.py')).toBe('text')
    // No file there.
    expect(['Import', '', undefined, null, 3].map(languageOf)).toEqual(Array(5).fill('typescript'))
  })
})

/** The names it finds, in order. */
const find = (items: (string | Searchable)[], text: string) =>
  search(
    items.map((item) => (typeof item === 'string' ? { label: item } : item)),
    text,
  ).map(({ item }) => item.label)

describe('a search', () => {
  test('without a text, gives what the app wants to start with', () => {
    expect(find(['b', { label: 'Props', searchOnly: true }, 'a'], '  ')).toEqual(['b', 'a'])
  })

  test.each([
    ['capitals', 'BUTTON', 'Button'],
    ['accents', 'resume', 'R\u00E9sum\u00E9'],
    ['letters tied together', 'coeur', 'C\u0152UR'],
    ['the apostrophe of a printer', "today's", 'Today\u2019s orders'],
    ['a name in one word', 'date field', 'DateField'],
    ['a dash', 'date-field', 'DateField'],
    ['any order', 'field date', 'DateField'],
    ['a part of a word', 'bobo', 'Combobox'],
    ['signs', '.env', 'The .env file'],
  ])('forgives %s', (_, text, label) => {
    expect(find(['Other', label], text)).toEqual([label])
  })

  test('wants every word, wherever it is', () => {
    const items = [
      { label: 'Props', detail: 'Button' },
      { label: 'Props', detail: 'Link' },
      { label: 'Button', group: 'Actions' },
    ]
    expect(search(items, 'button props').map(({ id }) => id)).toEqual([0])
    expect(search(items, 'actions button').map(({ id }) => id)).toEqual([2])
  })

  test('puts first what starts with it, then a word, a piece, a keyword, and what is around', () => {
    const items = [
      { label: 'Menu', detail: 'A list of actions' },
      { label: 'Tree', keywords: ['list'] },
      { label: 'Stylist' },
      { label: 'CheckList' },
      { label: 'List of tickets' },
      { label: 'List' },
      { label: 'Listing', searchOnly: true },
    ]
    expect(find(items, 'list')).toEqual([
      'List',
      'List of tickets',
      'Listing',
      'CheckList',
      'Stylist',
      'Tree',
      'Menu',
    ])
  })

  test('puts the group of the best answer first, and keeps each group in one piece', () => {
    const items = [
      { label: 'Tabs', group: 'Boxes' },
      { label: 'Table', group: 'Docs' },
      { label: 'Tab', group: 'Docs' },
      { label: 'Stab' },
    ]
    const { groups, more } = inGroups(search(items, 'tab'))
    expect(groups.map(({ title, items: found }) => [title, ...found.map(({ id }) => id)])).toEqual([
      ['Docs', 2, 1],
      ['Boxes', 0],
      [undefined, 3],
    ])
    expect(more).toBe(0)
  })
})
