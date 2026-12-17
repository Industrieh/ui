import * as React from 'react'

import { type IconName } from '../icons'
import { cx } from '../lib/cx'
import { Icon } from './icon'

export interface TreeNode {
  id: string
  /** null : une racine. */
  parent: string | null
  /** Position dans `columns`. Toujours à droite de son parent. */
  column: number
  /** Une forme par sorte : shape-star, shape-dot… */
  icon?: IconName
  /** Début du nom, en gris : « feat/ ». */
  prefix?: string
  title: string
  tag?: React.ReactNode
  /** Deuxième ligne : un Status, ou un texte. */
  detail?: React.ReactNode
  aside?: React.ReactNode
}
export interface TreeProps {
  label: string
  columns: string[]
  nodes: TreeNode[]
  selected?: string | null
  onSelect?: (id: string | null) => void
  /** Les nœuds à atténuer : hors d'un filtre ou d'une recherche. */
  dim?: (n: TreeNode) => boolean
  /** 100 par défaut. */
  zoom?: number
}
const NW = 184,
  NH = 62,
  ROW = 78,
  GAP = 34,
  HEAD = 44
/** Des objets attachés les uns aux autres, rangés par niveau. Survoler un nœud éclaire sa lignée. À placer dans une Box screen. */
export function Tree({
  label,
  columns,
  nodes,
  selected = null,
  onSelect,
  dim,
  zoom = 100,
}: TreeProps): React.JSX.Element {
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
    // Seulement les nœuds posés : deux nœuds parents l'un de l'autre ne le sont pas,
    // et remonter leur lignée ne finirait jamais.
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
    <div className="ih-tree">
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
            .map(({ n, x, y }) => (
              <button
                key={n.id}
                type="button"
                className={cx('ih-node', ((focus && !lit.has(n.id)) || dim?.(n)) && 'ih-node--dim')}
                aria-pressed={n.id === selected}
                style={{ left: x, top: y }}
                onClick={() => onSelect?.(n.id === selected ? null : n.id)}
                onPointerEnter={() => setHover(n.id)}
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
                <span className="ih-node__detail">
                  {n.detail && <span className="ih-node__text">{n.detail}</span>}
                  {n.aside !== undefined && <span className="ih-node__end">{n.aside}</span>}
                </span>
              </button>
            ))}
        </div>
      </div>
    </div>
  )
}
