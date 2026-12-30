import { Box, Table } from '@industrieh/ui-react'

const MONTHS = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const SITES = [
  { name: 'shop', visits: ['5,210', '4,980', '6,120', '6,480', '7,900', '9,340'] },
  { name: 'blog', visits: ['1,020', '1,140', '1,090', '1,320', '1,410', '1,280'] },
  { name: 'docs', visits: ['2,300', '2,150', '2,870', '3,010', '3,240', '2,960'] },
]

export default function WideTableExample() {
  return (
    <Box title="Visits per month" flush className="max-w-[340px]">
      <Table label="Visits per month">
        <thead>
          <tr>
            <th scope="col">Site</th>
            {MONTHS.map((month) => (
              <th key={month} scope="col" className="ih-number">
                {month}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {SITES.map(({ name, visits }) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              {visits.map((count, i) => (
                <td key={MONTHS[i]} className="ih-number">
                  {count}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </Table>
    </Box>
  )
}
