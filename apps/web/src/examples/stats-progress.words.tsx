import { Stats } from '@industrieh/ui-react'

export default function StatsWordsExample() {
  return (
    <Stats
      label="The repository"
      items={[
        { label: 'Packages', value: 14 },
        { label: 'Dependencies', value: 239 },
        { label: 'Vulnerabilities', value: 2, tone: 'warn' },
      ]}
    />
  )
}
