import { Box, Progress } from '@industrieh/ui-react'

// The bar stays gray while all is well. It only takes a color below a threshold.
function toneOf(left: number) {
  if (left < 20) return 'danger'
  return left < 40 ? 'warn' : 'muted'
}

const DISKS = [
  { name: 'atlas-1', left: 92, limit: 100 },
  { name: 'atlas-2', left: 64, limit: 80 },
  { name: 'shop-db', left: 31, limit: 70 },
  { name: 'blog-cache', left: 12, limit: 50 },
] as const

export default function ProgressRowsExample() {
  return (
    <Box title="Disks" flush>
      <table className="ih-table">
        <thead>
          <tr>
            <th scope="col">Disk</th>
            <th scope="col">Health</th>
          </tr>
        </thead>
        <tbody>
          {DISKS.map((d) => (
            <tr key={d.name}>
              <th scope="row">{d.name}</th>
              <td>
                <span className="inline-flex items-center gap-3">
                  <span className="w-10 text-right tabular-nums">{d.left}%</span>
                  <Progress
                    size="small"
                    total={100}
                    limit={d.limit}
                    parts={[{ value: d.left, tone: toneOf(d.left) }]}
                    // The share is written next to the bar. Its ceiling is not.
                    label={d.limit < 100 ? `Can be repaired up to ${d.limit}%` : ''}
                  />
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Box>
  )
}
