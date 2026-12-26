import { Link } from '@industrieh/ui-react'
import { Code, CodeBlock, Heading, Prose } from '@industrieh/ui-react/docs'

export default function ProseExample() {
  return (
    <Prose>
      <h1>Quickstart</h1>
      <p>From an empty folder to a site online, in three commands.</p>
      <Heading id="create">Create a project</Heading>
      <p>
        <Code>init</Code> asks for a name, then writes the files. Read{' '}
        <Link href="#/components/link">what each one does</Link> when you need to.
      </p>
      <CodeBlock language="shell" code="bunx atlas init" />
      <Heading id="folders" level={3}>
        What is in the folder
      </Heading>
      <ul>
        <li>
          <Code>pages/</Code>, one file per page.
        </li>
        <li>
          <Code>atlas.config.ts</Code>, the name and the region of the project.
        </li>
      </ul>
      <blockquote>A page is a file. Nothing else has to know that it exists.</blockquote>
    </Prose>
  )
}
