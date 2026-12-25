import { Box, Tag } from '@industrieh/ui-react'

import type { ComponentDoc, PropDoc } from './api'
import { source } from './links'
import { rich } from './rich'
import { href } from './route'

/** Four columns, stacked on a phone: the name, what it does, its type, its default. */
const COLUMNS = {
  all: 'md:grid-cols-[minmax(0,3fr)_minmax(0,5fr)_minmax(0,2fr)_minmax(0,7fr)] md:gap-x-5',
  /** No prop has a default: the column would be empty. */
  short: 'md:grid-cols-[minmax(0,3fr)_minmax(0,5fr)_minmax(0,8fr)] md:gap-x-5',
}

const mono = 'font-mono text-sm [overflow-wrap:anywhere]'

/** A union only breaks between its values. */
const typeText = (type: string) =>
  type.startsWith("'")
    ? type.split(' | ').map((value, i) => (
        <span key={value}>
          {i > 0 && ' | '}
          <span className="whitespace-nowrap">{value}</span>
        </span>
      ))
    : type

function Row({ prop, defaults }: { prop: PropDoc; defaults: boolean }) {
  return (
    <div
      role="row"
      className={`grid items-baseline gap-y-1.5 border-t border-line px-4 py-3 first:border-t-0 ${defaults ? COLUMNS.all : COLUMNS.short}`}
    >
      <div role="rowheader" className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
        <code className={`${mono} font-medium`}>{prop.name}</code>
        {prop.required && <Tag>required</Tag>}
      </div>
      <div role="cell" className="min-w-0 text-muted max-md:order-1">
        {prop.type === 'IconName' ? (
          <a className={`${mono} underline`} href={href({ page: 'foundations', section: 'icons' })}>
            IconName
          </a>
        ) : (
          <code className={mono}>{typeText(prop.type)}</code>
        )}
      </div>
      {defaults && (
        <div
          role="cell"
          className={`min-w-0 text-muted max-md:order-2 ${prop.default ? '' : 'max-md:hidden'}`}
        >
          {prop.default && (
            <>
              <span className="text-sm md:hidden">Default: </span>
              <code className={mono}>{prop.default}</code>
            </>
          )}
        </div>
      )}
      <div role="cell" className="min-w-0">
        {rich(prop.description)}
      </div>
    </div>
  )
}

function Table({ label, props }: { label: string; props: PropDoc[] }) {
  const defaults = props.some((p) => p.default)
  return (
    <div role="table" aria-label={label}>
      <div
        role="row"
        className={`hidden border-b border-line px-4 py-2 text-sm font-medium text-muted md:grid ${defaults ? COLUMNS.all : COLUMNS.short}`}
      >
        <span role="columnheader">Prop</span>
        <span role="columnheader">Type</span>
        {defaults && <span role="columnheader">Default</span>}
        <span role="columnheader">What it does</span>
      </div>
      <div role="rowgroup">
        {props.map((p) => (
          <Row key={p.name} prop={p} defaults={defaults} />
        ))}
      </div>
    </div>
  )
}

/** The props of one component, then the objects they are made of. */
export function Props({ component }: { component: ComponentDoc }) {
  const { name, file, description, props, attributes, shapes } = component
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="font-semibold">{name}</h3>
          <a
            className="text-sm text-muted underline hover:text-ink"
            href={source(`packages/ui-react/src/components/${file}.tsx`)}
          >
            {file}.tsx
          </a>
        </div>
        <p className="max-w-[70ch] text-muted">{rich(description)}</p>
      </div>

      <Box flush>
        <Table label={`Props of ${name}`} props={props} />
      </Box>

      {attributes.length > 0 && (
        <p className="text-muted">
          {rich(
            `It also takes every attribute of ${attributes.map((a) => `\`<${a}>\``).join(' or ')}, such as \`id\`, \`className\` or \`aria-describedby\`.`,
          )}
        </p>
      )}

      {shapes.map((shape) => (
        <div key={shape.name} className="flex flex-col gap-2">
          <h4>
            <code className={`${mono} font-medium`}>{shape.name}</code>
          </h4>
          {shape.description && <p className="text-muted">{rich(shape.description)}</p>}
          <Box flush>
            <Table label={shape.name} props={shape.props} />
          </Box>
        </div>
      ))}
    </div>
  )
}
