import { Code, PropsTable } from '@industrieh/ui-react/docs'

export default function PropsTableExample() {
  return (
    <PropsTable
      label="Options of deploy"
      rows={[
        {
          name: 'project',
          type: 'string',
          required: true,
          description: 'Its name, as in the settings.',
        },
        {
          name: 'region',
          type: "'paris' | 'montreal' | 'tokyo'",
          default: "'paris'",
          description: 'Where the site runs.',
        },
        {
          name: 'wait',
          type: 'boolean',
          default: 'false',
          description: (
            <>
              Gives the address once the site answers. Without it, read it later with{' '}
              <Code>status</Code>.
            </>
          ),
        },
        {
          name: 'force',
          type: 'boolean',
          tag: 'deprecated',
          description: 'Nothing any more: a deploy never stops halfway.',
        },
      ]}
    />
  )
}
