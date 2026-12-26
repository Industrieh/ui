import { Code, CodeBlock, Step, Steps } from '@industrieh/ui-react/docs'

export default function StepsExample() {
  return (
    <Steps>
      <Step title="Install the command">
        <CodeBlock language="shell" code="bun add --global atlas" />
      </Step>
      <Step title="Create a project">
        <p>
          It asks for a name and a region, then writes <Code>atlas.config.ts</Code>.
        </p>
        <CodeBlock language="shell" code="atlas init" />
      </Step>
      <Step title="Send it">
        <p>The address of the site is the last line of the answer.</p>
        <CodeBlock language="shell" code="atlas deploy" />
      </Step>
    </Steps>
  )
}
