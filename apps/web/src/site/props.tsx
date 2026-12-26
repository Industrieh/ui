import { PropsTable } from '@industrieh/ui-react/docs'

import type { ComponentDoc, PropDoc } from './api'
import { source } from './links'
import { rich } from './rich'
import { href } from './route'

const mono = 'font-mono text-sm [overflow-wrap:anywhere]'

/** The names of the icons have a page of their own. */
const typeOf = (type: string) =>
  type === 'IconName' ? (
    <a href={href({ page: 'foundations', section: 'icons' })}>IconName</a>
  ) : (
    type
  )

function Table({ label, props }: { label: string; props: PropDoc[] }) {
  return (
    <PropsTable
      label={label}
      rows={props.map(({ type, description, ...prop }) => ({
        ...prop,
        type: typeOf(type),
        description: rich(description),
      }))}
    />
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

      <Table label={`Props of ${name}`} props={props} />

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
          <Table label={shape.name} props={shape.props} />
        </div>
      ))}
    </div>
  )
}
