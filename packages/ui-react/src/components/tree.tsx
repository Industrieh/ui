import * as React from 'react'

import type { IconName } from '../icons'
import { cx } from '../lib/cx'
import { useFormat } from '../lib/format'
import { hasContent } from '../lib/has-content'
import { revealFocused } from '../lib/in-view'
import { useLabels } from '../lib/labels'
import { Icon } from './icon'
import { columnAt, layOut, lineageOf, linkOf, type PlacedNode, widthOf } from './tree-layout'

/** An object of the tree. */
export interface TreeNode {
  /** Unique in the tree. */
  id: string
  /** The id of its parent. `null`: a root, as for a parent that is not in the tree. */
  parent: string | null
  /** Index in `columns`, after the one of its parent: elsewhere, the node is not attached to it. */
  column: number
  /** One shape per kind: shape-star, shape-dot… */
  icon?: IconName
  /** Start of the name, in gray: "feat/". */
  prefix?: string
  /** The name of the object. */
  title: string
  /** On the right of the name. */
  tag?: React.ReactNode
  /** Second row: a Status, or some text. */
  detail?: React.ReactNode
  /** On the right of the second row. */
  aside?: React.ReactNode
}

export interface TreeProps {
  /** The name of the tree, for screen readers. */
  label: string
  /** The names of the levels, from left to right. */
  columns: string[]
  /** Every object. Each one points to its parent. */
  nodes: TreeNode[]
  /** The id of the selected object. `null`: none. */
  selected?: string | null
  /** The id of the object that was clicked, or `null` when it was already selected. */
  onSelect?: (id: string | null) => void
  /** The nodes to dim: outside a filter or a search. */
  dim?: (node: TreeNode) => boolean
  /** In percent. */
  zoom?: number
}

/**
 * Objects attached to each other, sorted by level. Hovering a node lights up its lineage. Goes in a
 * Box `screen`: it is drawn for a dark ground, in both themes.
 */
export function Tree({
  label,
  columns,
  nodes,
  selected = null,
  onSelect,
  dim,
  zoom = 100,
}: TreeProps): React.JSX.Element {
  const { number } = useFormat()
  const [hovered, setHovered] = React.useState<string | null>(null)
  const { nodes: placed, height } = React.useMemo(() => layOut(nodes), [nodes])
  const width = widthOf(columns.length)
  const scale = zoom / 100

  const find = (id: string | null) => placed.find(({ node }) => node.id === id)
  const focus = find(hovered) ?? find(selected)
  const lit = focus ? lineageOf(focus, placed) : undefined

  return (
    <div className="ih-tree" onFocus={revealFocused}>
      {/* A `transform` takes no room: this box takes the one of the plan, zoomed. */}
      <div style={{ width: width * scale, height: height * scale }}>
        <div
          className="ih-tree__plan"
          role="group"
          aria-label={label}
          style={{ width, height, transform: scale === 1 ? undefined : `scale(${scale})` }}
        >
          {columns.map((column, i) => (
            <div key={i} className="ih-tree__column" style={{ left: columnAt(i) }}>
              {column} <b>{number(nodes.filter((node) => node.column === i).length)}</b>
            </div>
          ))}
          <svg aria-hidden width={width} height={height}>
            <path d={drawLinks(placed)} />
            <path
              className="ih-tree__lit"
              d={drawLinks(
                placed.filter(
                  ({ node, parent }) => parent && lit?.has(node.id) && lit.has(parent.node.id),
                ),
              )}
            />
          </svg>
          {placed.map(({ node, parent, x, y }) => {
            const on = node.id === selected
            const outside = lit !== undefined && !lit.has(node.id)
            return (
              <button
                key={node.id}
                type="button"
                className={cx('ih-node', (outside || dim?.(node)) && 'ih-node--dim')}
                aria-pressed={onSelect && on}
                style={{ left: x, top: y }}
                onClick={() => onSelect?.(on ? null : node.id)}
                onPointerEnter={(e) => {
                  setHovered(node.id)
                  // The end of a long name is cut: the mouse shows it whole.
                  const name = e.currentTarget.querySelector('.ih-node__name')
                  const cut = name && name.scrollWidth > name.clientWidth
                  e.currentTarget.title = cut ? (name.textContent ?? '') : ''
                }}
                onPointerLeave={() => setHovered(null)}
              >
                <NodeContent node={node} parent={parent?.node} />
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/** The links of these nodes to their parents. A path is never empty: some browsers report it. */
const drawLinks = (placed: PlacedNode[]) => placed.map(linkOf).join('') || 'M0 0'

/** What is written on a node: its name, its state, and what it is attached to. */
function NodeContent({ node, parent }: { node: TreeNode; parent: TreeNode | undefined }) {
  const labels = useLabels()
  const { icon, prefix, title, tag, detail, aside } = node
  return (
    <>
      <span>
        {icon && <Icon name={icon} size={14} />}
        <span className="ih-node__name">
          {prefix && <i>{prefix}</i>}
          {title}
        </span>
        {hasContent(tag) && <span className="ih-node__end">{tag}</span>}
      </span>
      {(hasContent(detail) || hasContent(aside)) && (
        <span className="ih-node__detail">
          {hasContent(detail) && <span className="ih-node__text">{detail}</span>}
          {hasContent(aside) && <span className="ih-node__end">{aside}</span>}
        </span>
      )}
      {/* What the line says to the eye. */}
      {parent && (
        <span className="ih-hidden">
          , {labels.attachedTo} {parent.prefix}
          {parent.title}
        </span>
      )}
    </>
  )
}
