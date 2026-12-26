import { Callout, CodeBlock, Heading, Prose, TableOfContents } from '@industrieh/ui-react/docs'

const PARTS = [
  { id: 'before', title: 'Before you start' },
  { id: 'send', title: 'Send the site' },
  { id: 'undo', title: 'Go back' },
]

export default function ProseBesideExample() {
  return (
    <Prose aside={<TableOfContents items={PARTS} />}>
      <h1>Deploy a site</h1>
      <p>The site goes online with its address, and stays there until the next deploy.</p>
      <Heading id="before">Before you start</Heading>
      <p>The build has to pass on your computer. A deploy runs the same one.</p>
      <Heading id="send">Send the site</Heading>
      <CodeBlock language="shell" code="bunx atlas deploy" />
      <Callout title="One branch at a time">A second deploy waits for the first one.</Callout>
      <Heading id="undo">Go back</Heading>
      <p>Every version is kept. The one before is back online in a few seconds.</p>
    </Prose>
  )
}
