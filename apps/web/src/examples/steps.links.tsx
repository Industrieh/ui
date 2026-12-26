import { Prose, Step, Steps, TableOfContents } from '@industrieh/ui-react/docs'

const PARTS = [
  { id: 'move', title: 'Move the domain' },
  { id: 'move-add', title: 'Add it to the project', level: 3 },
  { id: 'move-point', title: 'Point it here', level: 3 },
  { id: 'move-wait', title: 'Wait for the certificate', level: 3 },
]

export default function StepsLinksExample() {
  return (
    <Prose aside={<TableOfContents items={PARTS} />}>
      <h2 id="move">Move the domain</h2>
      <p>The site stays online all along.</p>
      <Steps>
        <Step id="move-add" title="Add it to the project">
          <p>In the settings, under Domains.</p>
        </Step>
        <Step id="move-point" title="Point it here">
          <p>With the two lines that the settings give, where you bought the domain.</p>
        </Step>
        <Step id="move-wait" title="Wait for the certificate">
          <p>A few minutes, most of the time. Nothing to do.</p>
        </Step>
      </Steps>
    </Prose>
  )
}
