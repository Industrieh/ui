import { Box, Tier } from '@industrieh/ui-react'

const TIERS = ['C', 'B', 'A', 'S']

const PLANS = [
  ['Starter', 1],
  ['Team', 2],
  ['Business', 3],
  ['Atlas', 4],
] as const

export default function TierExample() {
  return (
    <Box title="Plans" flush>
      <table className="ih-table">
        <thead>
          <tr>
            <th scope="col">Plan</th>
            <th scope="col">Tier</th>
          </tr>
        </thead>
        <tbody>
          {PLANS.map(([plan, tier]) => (
            <tr key={plan}>
              <th scope="row">{plan}</th>
              <td>
                <Tier value={tier} max={4} label={`Tier ${TIERS[tier - 1]}, ${tier} out of 4`}>
                  {TIERS[tier - 1]}
                </Tier>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Box>
  )
}
