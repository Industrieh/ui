import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { UiProvider } from '../../ui-react/src/index'
import { show } from '../../ui-react/tests/show'
import { componentsCss, readRules } from '../../ui-styles/scripts/components.ts'
import { BarChart, LineChart, LiveChart, PartsChart, Sparkline } from '../src/index'
import { layOut, play } from './browser'

beforeEach(() => layOut())
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const all = (selector: string) => [...document.querySelectorAll(selector)]
const texts = (selector: string) => all(selector).map((one) => one.textContent)
const slider = () => screen.getByRole('slider')
const plot = () => document.querySelector('.ih-chart__plot')!

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const visits = [{ name: 'Visits', values: [12, 30, 21, null, 8] }]
const two = [
  { name: 'shop', values: [10, 20, 30, 40, 50] },
  { name: 'blog', values: [5, 8, 6, 9, 7] },
]

/** One measure each second. */
const points = (count: number) =>
  Array.from({ length: count }, (_, i) => ({ at: i * 1000, value: 10 + i }))
/** The second point of a line that is not smooth. */
const second = () => document.querySelector('.ih-chart__line')!.getAttribute('d')!.split('L')[1]

/** How far down the line of a LiveChart ends. */
const end = () => {
  const path = document.querySelector('.ih-chart__line')!.getAttribute('d')!
  return Number(path.split(' ').at(-1))
}

const heights = () =>
  all('.ih-chart__bar').map((bar) => {
    const [, base, top] = /^M\S+ (\S+?)V\S+Q\S+ (\S+)/.exec(bar.getAttribute('d')!) ?? []
    return base ? Number(base) - Number(top) : 0
  })
/** Two bars, up to 100. */
const bars = (values: number[], still = false) => (
  <BarChart
    label="Visits"
    labels={['a', 'b']}
    max={100}
    series={[{ name: 'v', values }]}
    still={still}
  />
)

describe('BarChart', () => {
  test('reads the highest bar while nobody asks for another one', () => {
    show(<BarChart label="Visits" labels={DAYS} series={visits} unit="km" />)
    expect(texts('.ih-chart__top b')).toEqual(['30\u00A0km'])
    expect(texts('.ih-chart__caption')).toEqual(['Tue'])
    expect(all('.ih-chart__bar--on')).toHaveLength(1)
    expect(texts('.ih-chart__name--on')).toEqual(['Tue'])
    // Nobody asked: there is no bubble.
    expect(all('.ih-chart__bubble')).toHaveLength(0)
    expect(slider().getAttribute('aria-valuetext')).toBe('Tue, 30\u00A0km')
  })

  test('`highlight` is another one, and one that does not exist breaks nothing', () => {
    const { rerender } = show(
      <BarChart label="Visits" labels={DAYS} series={visits} highlight={2} />,
    )
    expect(texts('.ih-chart__caption')).toEqual(['Wed'])
    rerender(<BarChart label="Visits" labels={DAYS} series={visits} highlight={99} />)
    expect(texts('.ih-chart__caption')).toEqual(['Fri'])
  })

  test('the keyboard reads each place, on top and in the bubble, then lets go', async () => {
    const user = userEvent.setup()
    show(<BarChart label="Visits" labels={DAYS} series={visits} />)
    await user.tab()
    expect(document.activeElement).toBe(slider())
    // jsdom has no keys for a range: a browser gives this event for an arrow.
    fireEvent.change(slider(), { target: { value: '3' } })
    expect(texts('.ih-chart__top b')).toEqual(['no value'])
    fireEvent.change(slider(), { target: { value: '2' } })
    expect(texts('.ih-chart__top b')).toEqual(['21'])
    expect(texts('.ih-chart__bubble b')).toEqual(['21'])
    await user.tab()
    expect(texts('.ih-chart__top b')).toEqual(['30'])
    expect(all('.ih-chart__bubble')).toHaveLength(0)
  })

  test('a mouse reads the place under it, and nothing once it is gone', () => {
    show(<BarChart label="Visits" labels={DAYS} series={visits} />)
    fireEvent.pointerMove(plot(), { clientX: 390, pointerType: 'mouse' })
    expect(texts('.ih-chart__top b')).toEqual(['8'])
    fireEvent.pointerLeave(plot(), { pointerType: 'mouse' })
    expect(texts('.ih-chart__top b')).toEqual(['30'])
  })

  test('a finger leaves what it read in sight, until it touches something else', () => {
    show(<BarChart label="Visits" labels={DAYS} series={visits} />)
    fireEvent.pointerDown(plot(), { clientX: 390, pointerType: 'touch', buttons: 1 })
    fireEvent.pointerUp(plot(), { pointerType: 'touch' })
    fireEvent.pointerLeave(plot(), { pointerType: 'touch' })
    expect(texts('.ih-chart__bubble b')).toEqual(['8'])
    fireEvent.pointerDown(document.body)
    expect(all('.ih-chart__bubble')).toHaveLength(0)
  })

  test('a finger that scrolls the page reads nothing', () => {
    show(<BarChart label="Visits" labels={DAYS} series={visits} />)
    fireEvent.pointerDown(plot(), { clientX: 390, pointerType: 'touch', buttons: 1 })
    fireEvent.pointerCancel(plot(), { pointerType: 'touch' })
    expect(texts('.ih-chart__top b')).toEqual(['30'])
  })

  test('several series keep their colors, with a name each', () => {
    show(<BarChart label="Visits" labels={DAYS} series={two} />)
    expect(texts('.ih-chart__values > span')).toEqual(['50shop', '7blog'])
    expect(all('.ih-chart__bar.ih-paint--1')).toHaveLength(5)
    expect(all('.ih-chart__bar.ih-paint--2')).toHaveLength(5)
    expect(slider().getAttribute('aria-valuetext')).toBe('Fri, shop 50, blog 7')
  })

  test('`color` stays when another series leaves, and `muted` is gray', () => {
    const shop = { name: 'shop', values: [1, 2], color: 1 } as const
    const blog = { name: 'blog', values: [2, 3], color: 2 } as const
    const chart = (series: (typeof shop | typeof blog)[]) => (
      <BarChart
        label="Visits"
        labels={['a', 'b']}
        series={series.map((one) => ({ ...one, values: [...one.values] }))}
      />
    )
    const { rerender } = show(chart([shop, blog]))
    rerender(chart([blog]))
    expect(all('.ih-chart__bar.ih-paint--2')).toHaveLength(1)
    rerender(
      <BarChart
        label="Visits"
        labels={['a']}
        series={[
          { name: 'now', values: [2] },
          { name: 'before', values: [3], muted: true },
        ]}
      />,
    )
    expect(all('.ih-chart__bar.ih-paint--muted')).toHaveLength(1)
  })

  test('stacked, the highest total is read, and the axis holds it', () => {
    show(
      <BarChart
        stacked
        label="Visits"
        labels={['a', 'b']}
        series={[
          { name: 'x', values: [60, 10] },
          { name: 'y', values: [50, 90] },
        ]}
      />,
    )
    expect(texts('.ih-chart__caption')).toEqual(['a'])
    expect(texts('.ih-chart__grid text').at(-1)).toBe('150')
  })

  test('`curve` draws a line along the bars, `target` a dashed one, named above', () => {
    show(
      <BarChart
        curve
        label="Chance"
        labels={DAYS}
        series={visits}
        max={100}
        unit="%"
        target={{ label: 'Goal', value: 50 }}
      />,
    )
    expect(all('.ih-chart__line')).toHaveLength(1)
    expect(all('line.ih-chart__target')).toHaveLength(1)
    expect(texts('.ih-chart__caption')).toEqual(['TueGoal 50%'])
    expect(slider().getAttribute('aria-label')).toBe('Chance, Goal 50%')
    expect(texts('.ih-chart__grid text').at(-1)).toBe('100%')
  })

  test('lying down, every number is written, and there is nothing to look for', () => {
    show(<BarChart horizontal label="Visits" labels={DAYS} series={two} unit="km" />)
    const list = screen.getByRole('list', { name: 'Visits' })
    expect(list.querySelector('li')!.textContent).toBe('Monshop 10\u00A0kmblog 5\u00A0km')
    expect(screen.queryByRole('slider')).toBeNull()
  })

  test('`caption` says it in words, and `hideTop` leaves the names', () => {
    const { rerender } = show(
      <BarChart
        label="Visits"
        labels={DAYS}
        series={visits}
        caption={(place) => `on day ${place + 1}`}
      />,
    )
    expect(texts('.ih-chart__caption')).toEqual(['on day 2'])
    rerender(<BarChart hideTop label="Visits" labels={DAYS} series={two} />)
    expect(all('.ih-chart__top')).toHaveLength(0)
    expect(texts('.ih-chart__legend li')).toEqual(['shop', 'blog'])
  })

  test('in French, the numbers and the words are', () => {
    show(
      <BarChart label="Visites" labels={['a']} series={[{ name: 'v', values: [null] }]} />,
      'fr-FR',
    )
    expect(texts('.ih-chart__top b')).toEqual(['aucune valeur'])
  })
})

describe('LineChart', () => {
  const dates = ['2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31']

  test('reads the last value, with its date, then the one that is asked for', () => {
    show(<LineChart label="Visits" dates={dates} series={two} />)
    expect(texts('.ih-chart__top b')).toEqual(['50', '7'])
    expect(texts('.ih-chart__caption')).toEqual(['31 December 2026'])
    fireEvent.change(slider(), { target: { value: '1' } })
    expect(texts('.ih-chart__caption')).toEqual(['28 December 2026'])
    expect(all('.ih-chart__cross')).toHaveLength(1)
  })

  test('two dates far apart are far apart on the axis', () => {
    show(
      <LineChart
        still
        straight
        label="Visits"
        dates={['2026-01-01', '2026-01-02', '2026-01-11']}
        series={[{ name: 'v', values: [1, 2, 3] }]}
      />,
    )
    const path = document.querySelector('.ih-chart__line')!.getAttribute('d')!
    const [a, b, c] = [...path.matchAll(/[ML]([\d.]+)/g)].map((m) => Number(m[1]))
    expect((c! - a!) / (b! - a!)).toBeCloseTo(10, 0)
  })

  test('a `null` cuts the line, and a value alone is a speck', () => {
    show(
      <LineChart
        label="Load"
        series={[{ name: 'v', values: [1, 2, null, 5, null, 3, 4, null] }]}
      />,
    )
    expect(all('path.ih-chart__line')).toHaveLength(2)
    expect(all('.ih-chart__speck')).toHaveLength(1)
    // The last value that there is.
    expect(texts('.ih-chart__top b')).toEqual(['4'])
  })

  test('`from` and `to` choose what is in sight, and what can be read', () => {
    show(<LineChart label="Visits" labels={DAYS} series={visits} from={1} to={2} />)
    expect(texts('.ih-chart__caption')).toEqual(['Wed'])
    fireEvent.pointerMove(plot(), { clientX: 0, pointerType: 'mouse' })
    expect(texts('.ih-chart__caption')).toEqual(['Tue'])
    // The axis only holds these values.
    expect(texts('.ih-chart__grid text').at(-1)).toBe('30')
  })

  test('a part that does not exist breaks nothing', () => {
    const { rerender } = show(<LineChart label="Visits" series={two} from={90} to={-4} />)
    expect(texts('.ih-chart__top b')).toEqual(['10', '5'])
    rerender(<LineChart label="Visits" series={two} from={-9} to={900} />)
    expect(texts('.ih-chart__top b')).toEqual(['50', '7'])
  })

  test('thousands of values are drawn, and only what a screen can show', () => {
    const values = Array.from({ length: 50_000 }, (_, i) => Math.sin(i / 100))
    show(<LineChart label="Load" series={[{ name: 'v', values }]} />)
    const path = document.querySelector('.ih-chart__line')!.getAttribute('d')!
    expect(path.split(/[LC]/).length).toBeLessThan(400 * 5)
    expect(all('.ih-chart__line--thin')).toHaveLength(1)
  })

  test('an axis past ten thousand is written short, all of it', () => {
    show(<LineChart label="Visits" series={[{ name: 'v', values: [4000, 18_000] }]} />)
    expect(texts('.ih-chart__grid text')).toEqual(['0', '10k', '20k'])
    expect(texts('.ih-chart__top b')).toEqual(['18,000'])
  })
})

describe('PartsChart', () => {
  const parts = [
    { label: 'Paid', value: 30 },
    { label: 'Left', value: 10 },
    { label: 'Gone', value: 0 },
  ]

  test('lists every part with its share and its number, and draws the ones that count', () => {
    show(<PartsChart label="Orders" parts={parts} />)
    expect(screen.getByRole('list', { name: 'Orders' })).toBeTruthy()
    expect(texts('.ih-parts__list li')).toEqual(['Paid75%30', 'Left25%10', 'Gone0%0'])
    expect(all('.ih-parts__bar > span')).toHaveLength(2)
  })

  test('as a ring, the total is in the middle, then the part under the pointer', () => {
    show(<PartsChart variant="ring" total="orders" label="Orders" parts={parts} />)
    const middle = document.querySelector('.ih-parts__ring > div')!
    expect(middle.textContent).toBe('40orders')
    fireEvent.pointerEnter(all('.ih-parts__list li')[1]!)
    expect(middle.textContent).toBe('1025%')
    fireEvent.pointerLeave(document.querySelector('.ih-parts')!, { pointerType: 'mouse' })
    expect(middle.textContent).toBe('40orders')
  })

  test('the first part has the accent, the others go to the lightest gray', () => {
    show(
      <PartsChart
        label="Orders"
        parts={['a', 'b', 'c', 'd'].map((label) => ({ label, value: 1 }))}
      />,
    )
    const marks = all('.ih-parts__key').map((key) => key.className.split('--')[1])
    expect(marks).toEqual(['accent', 'gray-1', 'gray-3', 'gray-4'])
  })

  test('nothing to share out breaks nothing', () => {
    show(<PartsChart variant="ring" label="Orders" parts={[{ label: 'Paid', value: 0 }]} />)
    expect(texts('.ih-parts__list li')).toEqual(['Paid0%0'])
    expect(all('.ih-parts__ring circle')).toHaveLength(1)
  })
})

test('Sparkline: a screen reader gets the first number and the last one', () => {
  show(<Sparkline label="Visits" unit="%" values={[45, 60, 79]} />)
  expect(screen.getByRole('img', { name: 'Visits, from 45% to 79%' })).toBeTruthy()
})

test('Sparkline: in French too', () => {
  show(<Sparkline label="Visites" values={[1, 2]} />, 'fr-FR')
  expect(screen.getByRole('img').getAttribute('aria-label')).toMatch(/^Visites, de 1 \S 2$/)
})

describe('LiveChart', () => {
  test('writes the last number, and its button stops it', async () => {
    const user = userEvent.setup()
    const { rerender } = show(<LiveChart label="Load" unit="%" points={points(5)} />)
    expect(texts('.ih-chart__values b')).toEqual(['14%'])
    await user.click(screen.getByRole('button', { name: 'Pause' }))
    rerender(<LiveChart label="Load" unit="%" points={points(9)} />)
    expect(texts('.ih-chart__values b')).toEqual(['14%'])
    await user.click(screen.getByRole('button', { name: 'Resume' }))
    expect(texts('.ih-chart__values b')).toEqual(['18%'])
  })

  test('slides from one measure to the next, and only in sight', () => {
    const { pass, scroll } = play()
    const { rerender } = show(<LiveChart label="Load" max={100} points={points(5)} />)
    scroll(true)
    pass(100)
    const before = end()
    rerender(<LiveChart label="Load" max={100} points={points(6)} />)
    pass(300)
    const between = end()
    // Higher on the plot, and not there yet.
    expect(between).toBeLessThan(before)
    pass(1500)
    const there = end()
    expect(there).toBeLessThan(between)
    scroll(false)
    rerender(<LiveChart label="Load" max={100} points={points(7)} />)
    pass(1500)
    expect(end()).toBe(there)
  })

  test('for a reader who asked for less motion, it is on the last measure at once', () => {
    const { pass, scroll } = play({ less: true })
    const { rerender } = show(<LiveChart label="Load" max={100} points={points(5)} />)
    scroll(true)
    rerender(<LiveChart label="Load" max={100} points={points(6)} />)
    const there = end()
    pass(500)
    expect(end()).toBe(there)
  })
})

describe('the motion', () => {
  test('the bars grow once the chart is in sight, then go to their new place', () => {
    const { pass, scroll } = play()
    const { rerender } = show(bars([100, 50]))
    pass(500)
    expect(heights()).toEqual([0, 0])
    scroll(true)
    pass(64)
    const growing = heights()[0]!
    expect(growing).toBeGreaterThan(0)
    pass(1000)
    const full = heights()
    expect(full[0]).toBeGreaterThan(growing)
    expect(full[0]! / full[1]!).toBeCloseTo(2, 1)

    // Changed on the way, it turns: it never jumps.
    rerender(bars([20, 50]))
    pass(100)
    const down = heights()[0]!
    expect(down).toBeLessThan(full[0]!)
    rerender(bars([100, 50]))
    pass(16)
    expect(Math.abs(heights()[0]! - down)).toBeLessThan(full[0]! * 0.2)
    pass(1000)
    expect(heights()).toEqual(full)
  })

  test.each([
    ['with `still`', false, true],
    ['for a reader who asked for less motion', true, false],
  ])('nothing moves %s', (_, less, still) => {
    const { pass, scroll } = play({ less })
    show(bars([100, 50], still))
    scroll(true)
    const there = heights()
    expect(there[0]).toBeGreaterThan(100)
    pass(300)
    expect(heights()).toEqual(there)
  })

  test('at the end, every number is the one that was asked for: the first mark of an axis stays', () => {
    const { pass, scroll } = play()
    const dates = Array.from({ length: 365 }, (_, i) =>
      new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10),
    )
    const year = [{ name: 'v', values: dates.map((_, i) => i) }]
    const { rerender } = show(<LineChart label="Visits" dates={dates} series={year} from={277} />)
    scroll(true)
    pass(1500)
    // From halfway, wherever it is.
    for (const ms of [64, 112, 160, 208, 256]) {
      rerender(<LineChart label="Visits" dates={dates} series={year} from={277} />)
      pass(ms)
      rerender(<LineChart label="Visits" dates={dates} series={year} from={0} />)
      pass(1500)
      expect(texts('.ih-chart__names text')[0]).toBe('Jan')
    }
  })

  test('another period glides, and the bars of a list that changed are there at once', () => {
    const { pass, scroll } = play()
    const { rerender } = show(<LineChart straight label="Visits" series={two} labels={DAYS} />)
    scroll(true)
    pass(1500)
    const before = second()
    rerender(<LineChart straight label="Visits" series={two} labels={DAYS} from={3} />)
    pass(100)
    const between = second()
    pass(1500)
    expect(new Set([before, between, second()]).size).toBe(3)
  })
})

const EMPTY = {
  BarChart: <BarChart label="a" labels={[]} series={[]} />,
  'BarChart without a series': <BarChart label="a" labels={['a']} series={[]} />,
  'BarChart lying': <BarChart horizontal label="a" labels={[]} series={visits} />,
  LineChart: <LineChart label="a" series={[]} />,
  'LineChart without a date': <LineChart label="a" series={visits} dates={[]} />,
  LiveChart: <LiveChart label="a" points={[]} />,
  PartsChart: <PartsChart label="a" parts={[]} />,
  Sparkline: <Sparkline label="a" values={[1]} />,
}
test.each(Object.entries(EMPTY))('%s: with nothing to draw, there is nothing', (_, chart) => {
  const { container } = show(chart)
  expect(container.textContent).toBe('')
})

test('data that comes late, and becomes shorter, breaks nothing', () => {
  const { rerender } = show(<LineChart label="a" series={[]} />)
  rerender(<LineChart label="a" series={[{ name: 'v', values: [1, 2, 3, 4] }]} />)
  expect(all('.ih-chart__line')).toHaveLength(1)
  fireEvent.change(slider(), { target: { value: '3' } })
  rerender(<LineChart label="a" series={[{ name: 'v', values: [7, 8] }]} />)
  expect(texts('.ih-chart__top b')).toEqual(['8'])
})

test('a server writes the numbers, and leaves the drawing to the browser', () => {
  const page = renderToString(
    <UiProvider locale="en-GB">
      <BarChart label="Visits" labels={DAYS} series={visits} />
      <LineChart label="Visits" series={two} />
      <PartsChart label="Orders" parts={[{ label: 'Paid', value: 3 }]} />
      <LiveChart label="Load" points={[{ at: 0, value: 4 }]} />
      <Sparkline label="Visits" values={[1, 2]} />
    </UiProvider>,
  )
  for (const text of ['<b>30</b>', '<b>50</b>', 'Paid', 'Visits, from 1 to 2'])
    expect(page).toContain(text)
  expect(page).not.toContain('ih-chart__grid')
})

// A class without a rule is a mistake: nobody would see that it does nothing.
test('every class of a chart has a rule', () => {
  const ruled = new Set(
    readRules(componentsCss()).flatMap(({ selector }) => selector.match(/ih-[\w-]+/g) ?? []),
  )
  const sources = import.meta.glob<string>('../src/**/*.{ts,tsx}', {
    query: '?raw',
    import: 'default',
    eager: true,
  })
  const used = Object.values(sources).flatMap((code) =>
    [...code.matchAll(/(?<!-)\bih-[\w-]*\w(?![\w-]*\$)/g)].map(([name]) => name),
  )
  expect(used).toContain('ih-chart__bar')
  // `--ih-x` is a variable, and these two only name a part.
  const known = new Set(['ih-chart__names'])
  expect([...new Set(used)].filter((name) => !ruled.has(name) && !known.has(name))).toEqual([])
})
