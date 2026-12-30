import { LiveChart } from '@industrieh/ui-charts'
import { Box } from '@industrieh/ui-react'
import { useEffect, useState } from 'react'

const EVERY = 1000
const loadAt = (at: number) =>
  Math.round(48 + 22 * Math.sin(at / 9000) + 9 * Math.sin(at / 2300) + 5 * Math.sin(at / 700))

/** The last minute, as a server would give it. */
const measure = (now: number) =>
  Array.from({ length: 60 }, (_, i) => now - (59 - i) * EVERY).map((at) => ({
    at,
    value: loadAt(at),
  }))

export default function LiveChartExample() {
  const [points, setPoints] = useState(() => measure(Date.now()))
  useEffect(() => {
    const timer = setInterval(() => setPoints(measure(Date.now())), EVERY)
    return () => clearInterval(timer)
  }, [])
  return (
    <Box title="atlas">
      <LiveChart label="Load of the server" unit="%" max={100} points={points} />
    </Box>
  )
}
