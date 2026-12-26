import { Heading, Prose, TableOfContents } from '@industrieh/ui-react/docs'

const PARTS = [
  { id: 'secrets', title: 'Secrets' },
  { id: 'add', title: 'Add one', level: 3 },
  { id: 'read', title: 'Read it in a page', level: 3 },
  { id: 'regions', title: 'Regions' },
]

export default function TableOfContentsExample() {
  return (
    <Prose aside={<TableOfContents items={PARTS} />}>
      <Heading id="secrets">Secrets</Heading>
      <p>A key that the site needs, and that nobody should read in its code.</p>
      <Heading id="add" level={3}>
        Add one
      </Heading>
      <p>From the settings of the project, or from the command line. Its value is never shown.</p>
      <Heading id="read" level={3}>
        Read it in a page
      </Heading>
      <p>By its name, on the server only. A page sent to the browser never holds it.</p>
      <Heading id="regions">Regions</Heading>
      <p>Where the site runs. Choose the one that is the closest to your readers.</p>
    </Prose>
  )
}
