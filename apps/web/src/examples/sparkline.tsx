import { Sparkline } from '@industrieh/ui-charts'
import { Box, List, ListRow } from '@industrieh/ui-react'

const SITES = [
  { name: 'atlas', visits: [310, 340, 335, 390, 420, 415, 470, 520] },
  { name: 'shop', visits: [820, 790, 805, 760, 700, 720, 690, 640] },
  { name: 'docs', visits: [150, 180, 140, 175, 160, 190, 165, 185] },
]

export default function SparklineExample() {
  return (
    <Box title="Sites" flush>
      <List>
        {SITES.map(({ name, visits }) => (
          <ListRow
            key={name}
            title={name}
            detail={`${visits.at(-1)} visits this week`}
            aside={<Sparkline label={`Visits of ${name}, over 8 weeks`} values={visits} />}
          />
        ))}
      </List>
    </Box>
  )
}
