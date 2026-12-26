import { Link } from '@industrieh/ui-react'
import { PropsTable } from '@industrieh/ui-react/docs'

export default function PropsTableFieldsExample() {
  return (
    <PropsTable
      label="Fields of Release"
      rows={[
        { name: 'id', type: 'string', description: 'Never the same twice.' },
        { name: 'url', type: 'string', description: 'The address of this version, for good.' },
        {
          name: 'project',
          type: <Link href="#/components/props-table">Project</Link>,
          description: 'The one that it belongs to.',
        },
      ]}
    />
  )
}
