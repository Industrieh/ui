import { Figure } from '@industrieh/ui-react'
import { Preview } from '@industrieh/ui-react/docs'

export default function PreviewExample() {
  return (
    <Preview
      label="A number and its trend"
      title="visits.tsx"
      code={`<Figure value={6240} label="visits this quarter" trend="Twice the last one" />`}
      caption="One per box: it is the number the screen is there to give."
    >
      <Figure value={6240} label="visits this quarter" trend="Twice the last one" />
    </Preview>
  )
}
