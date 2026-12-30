# @industrieh/ui-charts

Animated charts for the apps that use [`@industrieh/ui-react`](https://www.npmjs.com/package/@industrieh/ui-react): bars, lines, live values, the parts of a whole. They are drawn by this package, with no other library behind them, and they follow the theme and the accent of the app.

See them, with their props: https://industrieh.github.io/ui/#/components/bar-chart

## Install

```sh
bun add @industrieh/ui-charts@beta
# or
npm install @industrieh/ui-charts@beta
```

Keep `@beta` while the versions are betas: without it, npm gives the first one and stays there.

There is no style to import: the one of the charts comes with `@industrieh/ui-react/styles.css`.

## Use it

```tsx
import { LineChart } from '@industrieh/ui-charts'
import { Box } from '@industrieh/ui-react'

export function Visits() {
  return (
    <Box title="Visits">
      <LineChart
        area
        label="Visits each day"
        dates={['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31']}
        series={[{ name: 'shop', values: [820, 910, 870, 1040] }]}
      />
    </Box>
  )
}
```

| Component    | Draws                                                                              |
| ------------ | ---------------------------------------------------------------------------------- |
| `BarChart`   | Bars, standing or lying, side by side or stacked, that can turn into a curve       |
| `LineChart`  | Up to five lines, over time or not, with a zoom, up to tens of thousands of values |
| `LiveChart`  | A measure that keeps coming, and slides                                            |
| `PartsChart` | One whole in parts, as a bar or a ring                                             |
| `Sparkline`  | A line in the space of a word, on a row of a list                                  |

## Good to know

- **A finger reads them**: it goes along the chart, and still scrolls the page up and down. What is read is on top, where no finger hides it, and in a small bubble. The arrow keys do the same, and screen readers get each value.
- **They move**: they are drawn as the reader gets to them, then go from one value to the next. Nothing moves with `still`, nor for a reader who asked the computer for less motion.
- **`@industrieh/ui-motion` is not needed**: that package moves the other components.
- Give the same lists again when nothing changed: with thousands of values, a new list at each render is read again each time.
- It takes about 16 kB, compressed.

## Without a browser

`@industrieh/ui-charts/core` holds what the charts compute: the axis and its round steps, the dates below, the paths, the choice of the points to draw. Only functions, without React and without a page, for a drawing of your own or for an app made with React Native.

```ts
import { axisOf, scale, smooth } from '@industrieh/ui-charts/core'

const { span, ticks } = axisOf([0, 1040]) // [0, 1500], [0, 500, 1000, 1500]
```

## License

[MIT](LICENSE).
