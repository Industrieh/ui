import { Link } from '@industrieh/ui-react'
import { Callout, CodeBlock } from '@industrieh/ui-react/docs'

export default function CalloutContentExample() {
  return (
    <div className="flex flex-col gap-4">
      <Callout>
        Looking for every option? They are in <Link href="#/components/callout">the reference</Link>
        .
      </Callout>
      <Callout tone="warn" title="Keep the key out of the code">
        <p>Whoever reads the repository could use it. Put it in the settings of the project:</p>
        <CodeBlock language="shell" code="bunx atlas secret set SHOP_KEY" />
        <ul>
          <li>
            Every deploy gets it, as <code>SHOP_KEY</code>.
          </li>
          <li>The logs never show it.</li>
        </ul>
      </Callout>
    </div>
  )
}
