import { Preview } from '@industrieh/ui-react/docs'

const PLANETS = [
  { orbit: 60, x: 367, y: 117 },
  { orbit: 110, x: 225, y: 45 },
  { orbit: 160, x: 471, y: 152 },
]

export default function PreviewPictureExample() {
  return (
    <Preview flush label="A small system" caption="Three planets, each one on its own orbit.">
      <svg
        viewBox="0 0 640 200"
        role="img"
        aria-label="A star and its three planets"
        className="block w-full bg-block"
      >
        {PLANETS.map(({ orbit, x, y }) => (
          <g key={orbit}>
            <circle cx={320} cy={100} r={orbit} className="fill-none stroke-line" />
            <circle cx={x} cy={y} r={7} className="fill-muted" />
          </g>
        ))}
        <circle cx={320} cy={100} r={14} className="fill-accent" />
      </svg>
    </Preview>
  )
}
