import * as React from 'react'

import { type IconName } from '../icons'
import { cx } from '../lib/cx'
import { useFocusInView } from '../lib/in-view'
import { useLabels } from '../lib/labels'
import { Icon } from './icon'

export interface TreeNode {
  /** Unique in the tree. */
  id: string
  /** The id of its parent. `null`: a root. */
  parent: string | null
  /** Index in `columns`. Always to the right of its parent. */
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
  dim?: (n: TreeNode) => boolean
  /** In percent. */
  zoom?: number
}
const NW = 184,
  NH = 62,
  ROW = 78,
  GAP = 34,
  HEAD = 44
/** Objects attached to each other, sorted by level. Hovering a node lights up its lineage. Goes in a Box screen. */
export function Tree({
  label,
  columns,
  nodes,
  selected = null,
  onSelect,
  dim,
  zoom = 100,
}: TreeProps): React.JSX.Element {
  const labels = useLabels()
  const root = React.useRef<HTMLDivElement>(null)
  useFocusInView(root)
  const [hover, setHover] = React.useState<string | null>(null)
  const { at, links, height, up } = React.useMemo(() => {
    const ids = new Set(nodes.map((n) => n.id)),
      kids = new Map<string | null, TreeNode[]>(),
      placed = new Map<string, { n: TreeNode; x: number; y: number }>(),
      pairs: [string, string][] = [],
      parents = new Map<string, string>()
    nodes.forEach((n) => {
      const p = n.parent !== null && ids.has(n.parent) && n.parent !== n.id ? n.parent : null
      if (p) parents.set(n.id, p)
      kids.set(p, [...(kids.get(p) ?? []), n])
    })
    let y = HEAD
    const place = (n: TreeNode): number => {
      const below = [...(kids.get(n.id) ?? [])]
        .toSorted((a, b) => a.column - b.column)
        .map((k) => {
          pairs.push([n.id, k.id])
          return place(k)
        })
      let h: number
      if (below.length) h = (below[0] + below[below.length - 1]) / 2
      else {
        h = y
        y += ROW
      }
      placed.set(n.id, { n, x: n.column * (NW + GAP), y: h })
      return h
    }
    ;(kids.get(null) ?? []).forEach((n, i) => {
      if (i) y += 16
      place(n)
    })
    return { at: placed, links: pairs, height: y - ROW + NH, up: parents }
  }, [nodes])
  const line = ([a, b]: [string, string]) => {
    const p = at.get(a)!,
      c = at.get(b)!,
      x = p.x + NW,
      y = p.y + NH / 2,
      y2 = c.y + NH / 2,
      d = y2 - y
    if (Math.abs(d) < 1) return `M${x} ${y}H${c.x}`
    const m = x + GAP / 2,
      s = Math.sign(d),
      r = Math.min(10, Math.abs(d) / 2)
    return `M${x} ${y}H${m - r}Q${m} ${y} ${m} ${y + s * r}V${y2 - s * r}Q${m} ${y2} ${m + r} ${y2}H${c.x}`
  }
  const focus = hover && at.has(hover) ? hover : selected && at.has(selected) ? selected : null,
    lit = new Set<string>()
  if (focus) {
    for (let a: string | undefined = focus; a; a = up.get(a)) lit.add(a)
    // Placed nodes only: two nodes that are each other's parent are never placed,
    // and walking up their lineage would never end.
    for (const id of at.keys()) {
      for (let a: string | undefined = id; a; a = up.get(a)) {
        if (a === focus) {
          lit.add(id)
          break
        }
      }
    }
  }
  const width = columns.length * (NW + GAP) - GAP,
    k = zoom / 100
  return (
    <div ref={root} className="ih-tree">
      <div style={{ width: width * k, height: height * k }}>
        <div
          className="ih-tree__plan"
          role="group"
          aria-label={label}
          style={{ width, height, transform: k === 1 ? undefined : `scale(${k})` }}
        >
          {columns.map((c, i) => (
            <div key={c} className="ih-tree__column" style={{ left: i * (NW + GAP) }}>
              {c} <b>{nodes.filter((n) => n.column === i).length}</b>
            </div>
          ))}
          <svg aria-hidden width={width} height={height}>
            <path d={links.map(line).join('') || 'M0 0'} />
            <path
              className="ih-tree__lit"
              d={
                links
                  .filter(([a, b]) => lit.has(a) && lit.has(b))
                  .map(line)
                  .join('') || 'M0 0'
              }
            />
          </svg>
          {[...at.values()]
            .toSorted((a, b) => a.n.column - b.n.column || a.y - b.y)
            .map(({ n, x, y }) => {
              const parent = at.get(up.get(n.id) ?? '')?.n
              return (
                <button
                  key={n.id}
                  type="button"
                  className={cx(
                    'ih-node',
                    ((focus && !lit.has(n.id)) || dim?.(n)) && 'ih-node--dim',
                  )}
                  aria-pressed={onSelect && n.id === selected}
                  style={{ left: x, top: y }}
                  onClick={() => onSelect?.(n.id === selected ? null : n.id)}
                  onPointerEnter={(e) => {
                    setHover(n.id)
                    // The end of a long name is cut: the mouse shows it whole.
                    const name = e.currentTarget.querySelector('.ih-node__name')
                    const cut = name && name.scrollWidth > name.clientWidth
                    e.currentTarget.title = cut ? (name.textContent ?? '') : ''
                  }}
                  onPointerLeave={() => setHover(null)}
                >
                  <span>
                    {n.icon && <Icon name={n.icon} size={14} />}
                    <span className="ih-node__name">
                      {n.prefix && <i>{n.prefix}</i>}
                      {n.title}
                    </span>
                    {n.tag && <span className="ih-node__end">{n.tag}</span>}
                  </span>
                  {(n.detail || n.aside !== undefined) && (
                    <span className="ih-node__detail">
                      {n.detail && <span className="ih-node__text">{n.detail}</span>}
                      {n.aside !== undefined && <span className="ih-node__end">{n.aside}</span>}
                    </span>
                  )}
                  {/* What the line says to the eye. */}
                  {parent && (
                    <span className="ih-hidden">
                      , {labels.attachedTo} {parent.prefix}
                      {parent.title}
                    </span>
                  )}
                </button>
              )
            })}
        </div>
      </div>
    </div>
  )
}
