import { STAGGER, useMoving } from './motion'

interface Growing {
  lists: (number | null)[][]
  count: number
  seen: boolean
  still: boolean
}

/**
 * The numbers of the bars, series after series: where they are now, and where they go. They grow from
 * zero once the chart is in sight.
 */
export function useGrowing({ lists, count, seen, still }: Growing): {
  values: number[]
  wanted: number[]
} {
  const wanted = lists.flatMap((list) => Array.from({ length: count }, (_, i) => list[i] ?? 0))
  const none = wanted.map(() => 0)
  const about = `${lists.length} ${count}`
  const values = useMoving(seen ? wanted : none, {
    start: none,
    born: 0,
    stagger: STAGGER,
    still,
    about,
  })
  return { values, wanted }
}
