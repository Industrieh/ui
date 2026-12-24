import type { TreeNode } from './tree'

/*
 * Where the nodes of a Tree go, in pixels. A column holds the nodes of one level. Children are one
 * below the other, and their parent is in the middle of them, on the left.
 */

/** The size of a node. `.ih-node` has the same one, in `tree.css` of `ui-styles`. */
const NODE_WIDTH = 184
const NODE_HEIGHT = 62
/** Between two columns: the links turn in the middle of it. */
const GAP = 34
/** From the top of a node to the top of the next one. */
const ROW = 78
/** What sets two trees apart, on top of `ROW`. */
const BETWEEN_TREES = 16
/** The names of the columns, above the nodes. */
const HEAD = 44
/** The corners of the links. */
const CORNER = 10

export interface PlacedNode {
  node: TreeNode
  /** The node it is attached to. */
  parent: PlacedNode | undefined
  x: number
  y: number
}

export interface TreeLayout {
  /** Every node, column by column, then from top to bottom: the order of the keyboard. */
  nodes: PlacedNode[]
  height: number
}

/** The left side of a column. */
export const columnAt = (index: number): number => index * (NODE_WIDTH + GAP)

/** The width of a tree with that many columns. */
export const widthOf = (columns: number): number => Math.max(0, columnAt(columns) - GAP)

/** A node, the one it is attached to, and so on up to the root. */
function upFrom(placed: PlacedNode | undefined): PlacedNode[] {
  return placed ? [placed, ...upFrom(placed.parent)] : []
}

/** Gives every node its place. */
export function layOut(nodes: TreeNode[]): TreeLayout {
  const byId = new Map<string, PlacedNode>()
  for (const node of nodes)
    byId.set(node.id, { node, parent: undefined, x: columnAt(node.column), y: 0 })

  const placed = [...byId.values()]
  for (const child of placed) {
    const parent = child.node.parent === null ? undefined : byId.get(child.node.parent)
    // Only on its left, or the two would be drawn one over the other. It also means that a way up
    // always ends, even when two nodes each say that the other is their parent.
    if (parent && parent.node.column < child.node.column) child.parent = parent
  }

  /** The top of the next node without children. */
  let next = HEAD
  const place = (parent: PlacedNode) => {
    const children = placed
      .filter((child) => child.parent === parent)
      .toSorted((a, b) => a.node.column - b.node.column)
    for (const child of children) place(child)

    const [first] = children
    const last = children.at(-1)
    if (first && last) parent.y = (first.y + last.y) / 2
    else {
      parent.y = next
      next += ROW
    }
  }
  for (const [i, root] of placed.filter((node) => !node.parent).entries()) {
    if (i > 0) next += BETWEEN_TREES
    place(root)
  }

  return {
    nodes: placed.toSorted((a, b) => a.node.column - b.node.column || a.y - b.y),
    height: next - ROW + NODE_HEIGHT,
  }
}

/** The ids of a node, of what it is attached to, and of everything attached to it. */
export function lineageOf(focus: PlacedNode, nodes: PlacedNode[]): Set<string> {
  const above = upFrom(focus)
  const below = nodes.filter((other) => upFrom(other).includes(focus))
  return new Set([...above, ...below].map(({ node }) => node.id))
}

/** The line from a node to its parent, for the `d` of a `<path>`: two corners when it turns. */
export function linkOf(child: PlacedNode): string {
  const { parent } = child
  if (!parent) return ''
  const from = { x: parent.x + NODE_WIDTH, y: parent.y + NODE_HEIGHT / 2 }
  const to = { x: child.x, y: child.y + NODE_HEIGHT / 2 }
  const drop = to.y - from.y
  if (Math.abs(drop) < 1) return `M${from.x} ${from.y}H${to.x}`

  const middle = from.x + GAP / 2
  const corner = Math.min(CORNER, Math.abs(drop) / 2)
  const turn = Math.sign(drop) * corner
  return [
    `M${from.x} ${from.y}H${middle - corner}`,
    `Q${middle} ${from.y} ${middle} ${from.y + turn}`,
    `V${to.y - turn}`,
    `Q${middle} ${to.y} ${middle + corner} ${to.y}`,
    `H${to.x}`,
  ].join('')
}
