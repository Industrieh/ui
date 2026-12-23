import { Box } from '@industrieh/ui-react'

const PAGES = [
  ['Home', '6,120', '1.2 s'],
  ['Catalog', '4,310', '1.8 s'],
  ['Cart', '2,050', '0.9 s'],
] as const

export default function BoxTableExample() {
  return (
    <Box title="Pages" flush>
      <table className="ih-table">
        <thead>
          <tr>
            <th scope="col">Page</th>
            <th scope="col" className="ih-number">
              Visits
            </th>
            <th scope="col" className="ih-number">
              Loads in
            </th>
          </tr>
        </thead>
        <tbody>
          {PAGES.map(([page, visits, time]) => (
            <tr key={page}>
              <th scope="row">{page}</th>
              <td className="ih-number">{visits}</td>
              <td className="ih-number">{time}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Box>
  )
}
