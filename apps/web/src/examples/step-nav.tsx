import { StepNav } from '@industrieh/ui-react'

export default function StepNavExample() {
  return (
    <StepNav
      label="Create a project"
      items={[
        { label: 'Name', href: '#/components/field', done: true },
        { label: 'Machine', href: '#/components/radio-group', done: true },
        { label: 'Region', href: '#/components/step-nav', current: true },
        { label: 'Team' },
        { label: 'Review' },
      ]}
    />
  )
}
