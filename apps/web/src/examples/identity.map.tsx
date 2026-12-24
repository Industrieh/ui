import { Box, Identity } from '@industrieh/ui-react'

// Each site belongs to a team. The color says which one; the legend gives the names.
const SITES = [
  { x: 40, y: 50, team: 1 },
  { x: 92, y: 34, team: 1 },
  { x: 150, y: 70, team: 2 },
  { x: 210, y: 40, team: 2 },
  { x: 236, y: 96, team: 3 },
  { x: 120, y: 112, team: 3 },
] as const

const TEAMS = { 1: 'Atlas', 2: 'Harbor', 3: 'Meridian' } as const
// Whole class names, so that Tailwind finds them.
const FILL = { 1: 'fill-identity-1', 2: 'fill-identity-2', 3: 'fill-identity-3' } as const

export default function IdentityMapExample() {
  return (
    <Box screen title="Sites">
      <div className="flex flex-col gap-4 px-4 pb-4">
        <svg viewBox="0 0 280 140" className="w-full max-w-md" role="img" aria-label="Six sites">
          <rect width={280} height={140} rx={8} className="fill-land" />
          {SITES.map((s) => (
            <rect
              key={`${s.x}-${s.y}`}
              x={s.x - 5}
              y={s.y - 5}
              width={10}
              height={10}
              rx={3}
              className={FILL[s.team]}
            >
              <title>{TEAMS[s.team]}</title>
            </rect>
          ))}
        </svg>
        <div className="flex flex-wrap gap-5">
          <Identity color={1}>Atlas, 2 sites</Identity>
          <Identity color={2}>Harbor, 2 sites</Identity>
          <Identity color={3}>Meridian, 2 sites</Identity>
        </div>
      </div>
    </Box>
  )
}
