import { Explain } from '@industrieh/ui-react'

export default function ExplainExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      <p>
        This month costs{' '}
        <Explain text="29 for the plan, and 13 for 4 GB of files.">42 euros</Explain>, like the last
        one.
      </p>
      <p className="flex items-center gap-1">
        Error budget: 61%
        <Explain
          label="About the error budget"
          text="What is left before the site has been down for longer than you promised, over 30 days."
        />
      </p>
    </div>
  )
}
