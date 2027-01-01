# @industrieh/ui-charts

## 0.1.0-beta.0

### Minor Changes

- 73ccbba: The first version: charts for the apps that use `@industrieh/ui-react`, drawn and moved by this package, with no other library behind them.

  - **`BarChart`**: bars, standing or lying, side by side or stacked. One of them is strong, the highest unless `highlight` says otherwise. With `curve`, they thin out into a curve.
  - **`LineChart`**: up to five lines, over dates or not, with holes where there is no value. `from` and `to` choose what is in sight, and the chart glides there. It draws tens of thousands of values, and loses no peak.
  - **`LiveChart`**: a measure that keeps coming, and slides, with a button that stops it.
  - **`PartsChart`**: one whole in parts, as a bar or a ring.
  - **`Sparkline`**: a line in the space of a word.

  A finger, a mouse and the arrow keys read every value: it is on top, and in a small bubble. Nothing moves with `still`, nor for a reader who asked the computer for less motion. Their style comes with `@industrieh/ui-react/styles.css`.

  `@industrieh/ui-charts/core` holds what they compute, without React and without a browser.

### Patch Changes

- Updated dependencies [183f0e1]
- Updated dependencies [73ccbba]
  - @industrieh/ui-react@0.1.0-beta.6
