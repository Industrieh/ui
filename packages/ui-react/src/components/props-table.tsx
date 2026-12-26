import * as React from 'react'

import { cx } from '../lib/cx'
import { useLabels } from '../lib/labels'
import { Box } from './box'
import { Tag } from './tag'

export interface PropsTableProps {
  /** What the rows are, for screen readers: "Props of Button". */
  label: string
  /** The rows, in display order. */
  rows: {
    /** As it is written in the code. */
    name: string
    /** Its type, as it is written in the code. A link when this type has a page. */
    type: React.ReactNode
    /** Says so next to the name. */
    required?: boolean
    /** Another short word next to the name: `deprecated`. */
    tag?: string
    /** What it is when it is left out. Without any, the table has no column for them. */
    default?: string
    /** What it does, or what it is. */
    description: React.ReactNode
  }[]
}

/** The props of a component, the options of a function, the fields of an object. */
export function PropsTable({ label, rows }: PropsTableProps): React.JSX.Element | null {
  const labels = useLabels()
  const defaults = rows.some((row) => row.default)

  if (rows.length === 0) return null
  return (
    <Box flush>
      {/* The roles are written: a `<table>` loses its own ones when its rows are stacked. */}
      <div role="table" aria-label={label} className={cx('ih-props', defaults && 'ih-props--four')}>
        <div role="rowgroup" className="ih-props__head">
          <div role="row" className="ih-props__row">
            <span role="columnheader">{labels.name}</span>
            <span role="columnheader">{labels.type}</span>
            {defaults && <span role="columnheader">{labels.byDefault}</span>}
            <span role="columnheader">{labels.description}</span>
          </div>
        </div>
        <div role="rowgroup">
          {rows.map((row) => (
            <div key={row.name} role="row" className="ih-props__row">
              <div role="rowheader" className="ih-props__name">
                <code>{row.name}</code>
                {row.required && <Tag>{labels.required}</Tag>}
                {row.tag && <Tag>{row.tag}</Tag>}
              </div>
              <div role="cell" className="ih-props__type">
                <code>{typeof row.type === 'string' ? <Type text={row.type} /> : row.type}</code>
              </div>
              {defaults && (
                <div role="cell" className="ih-props__default">
                  {row.default && (
                    <>
                      <span className="ih-props__label">{labels.byDefault}: </span>
                      <code>{row.default}</code>
                    </>
                  )}
                </div>
              )}
              <div role="cell" className="ih-props__text">
                {row.description}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Box>
  )
}

/** A choice of texts goes to the next line between two of them, not in the middle of one. */
function Type({ text }: { text: string }) {
  if (!/^['"]/.test(text)) return text
  return text.split(' | ').map((value, i) => (
    <React.Fragment key={value}>
      {i > 0 && ' | '}
      <span className="ih-props__value">{value}</span>
    </React.Fragment>
  ))
}
