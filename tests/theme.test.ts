import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { readLooks } from '../apps/web/scripts/looks'
import { THEME_SCREEN } from '../apps/web/src/site/route'
import { ACCENTED } from '../apps/web/src/theme/accented'
import { isLow, measure, shown } from '../apps/web/src/theme/checks'
import {
  fromOklch,
  readPlain,
  type Rgba,
  toHex,
  toOklch,
  writeColor,
} from '../apps/web/src/theme/color'
import {
  mainColor,
  repair,
  roundness,
  roundnessOf,
  tint,
  tintOf,
} from '../apps/web/src/theme/quick'
import { decodeTheme, encodeTheme } from '../apps/web/src/theme/share'
import { reduce, startWith, type Step } from '../apps/web/src/theme/steps'
import {
  isSafe,
  lookCss,
  previewCss,
  readSides,
  readTheme,
  resolve,
  type Values,
  VARIABLES,
  withSide,
  writeTheme,
} from '../apps/web/src/theme/values'
import { accents, themeFile } from '../packages/ui-styles/scripts/themes'
import { colorblindGap } from '../packages/ui-styles/tests/color'

const read = (color: string): Rgba => {
  const found = readPlain(color)
  if (!found) throw new Error(`not a color: ${color}`)
  return found
}
const low = (values: Values) =>
  measure(values, readPlain)
    .filter(isLow)
    .map(({ front, ground, theme, ratio }) => `${front} on ${ground}, ${theme}: ${shown(ratio)}`)

describe('a theme file', () => {
  test('the default one changes nothing, and none of its names is unknown', () => {
    expect(readTheme(themeFile())).toEqual({ values: {}, unknown: [], extra: false })
  })

  test('what is written is read back', () => {
    const values = {
      '--color-block': 'light-dark(#fffdf8, rgb(31 27 24 / 0.5))',
      '--background-image-page':
        'radial-gradient(60% 70% at 12% 8%, light-dark(#bcd6fb, #1d3a63), transparent 70%), linear-gradient(red, blue)',
      '--blur-above': '24px',
      '--font-sans': '"A; strange name", serif',
    }
    expect(readTheme(writeTheme(values)).values).toEqual(values)
    expect(readTheme(writeTheme({}))).toEqual({ values: {}, unknown: [], extra: false })
  })

  test('comments, several blocks, imports and lines cut in two are read', () => {
    const { values, unknown, extra } = readTheme(`
      @import "tailwindcss";
      /* @theme { --color-bar: red; } */
      @theme { --color-block:
        #111; }
      @theme static { --radius-block: 4px }
    `)
    expect(values).toEqual({ '--color-block': '#111', '--radius-block': '4px' })
    expect(unknown).toEqual([])
    expect(extra).toBe(false)
  })

  test('lines alone are read, without @theme around', () => {
    expect(readTheme('--radius-block: 4px;\n--color-ink: #000').values).toEqual({
      '--radius-block': '4px',
      '--color-ink': '#000',
    })
  })

  test('what a theme cannot hold is said', () => {
    expect(readTheme('@theme { --color-blok: red; --spacing-4: 2px; }').unknown).toEqual([
      '--color-blok',
      '--spacing-4',
    ])
    expect(readTheme('@theme { --radius-block: 2px; } .ih-box { color: red; }')).toMatchObject({
      values: { '--radius-block': '2px' },
      extra: true,
    })
    expect(readTheme('.ih-box { --radius-block: 2px; }')).toMatchObject({ values: {}, extra: true })
    expect(readTheme('@theme { @keyframes a { to { top: 0 } } --radius-block: 2px; }').extra).toBe(
      true,
    )
  })

  test('a file that is not finished does not stop the reading', () => {
    for (const css of ['', '@theme', '@theme {', '@theme { --color-block: light-dark(', '}}', '/*'])
      expect(() => readTheme(css)).not.toThrow()
  })
})

const THEMES = join(import.meta.dirname, '../packages/ui-styles/themes')

describe.each(readdirSync(THEMES))('the theme %s', (file) => {
  const css = readFileSync(join(THEMES, file), 'utf8')
  const { values, unknown, extra } = readTheme(css)

  test('only holds variables of the list, and says how to import it', () => {
    expect({ unknown, extra }).toEqual({ unknown: [], extra: false })
    expect(css).toContain(`@import "@industrieh/ui-styles/themes/${file}";`)
  })

  test('passes the contrasts of the default one', () => {
    expect(low(values)).toEqual([])
  })

  // Two lines of a chart get two identity colors that follow each other.
  test('has identity colors that a colorblind reader tells apart', () => {
    const colors = [1, 2, 3, 4, 5].map((n) => readSides(values[`--color-identity-${n}`]!))
    for (const [i, one] of colors.slice(1).entries())
      for (const side of ['light', 'dark'] as const)
        expect(colorblindGap(colors[i]![side], one[side])).toBeGreaterThanOrEqual(8)
  })

  test('can be shown by the editor, and sent in a link', async () => {
    expect(Object.entries(values).filter(([, value]) => !isSafe(value))).toEqual([])
    expect(await decodeTheme(await encodeTheme(values))).toEqual(values)
  })
})

test('the themes that take the accents are the ones where each accent can be read', () => {
  const themes = readdirSync(THEMES).map((file) => ({
    id: file.replace('.css', ''),
    values: readTheme(readFileSync(join(THEMES, file), 'utf8')).values,
  }))
  const readable = [{ id: 'default', values: {} }, ...themes].filter(({ values }) =>
    Object.values(accents).every(({ dark, light }) => {
      const colors = Object.entries(light).map(([name, color]) => [
        `--color-${name}`,
        `light-dark(${color}, ${Object.entries(dark).find(([other]) => other === name)?.[1]})`,
      ])
      return low({ ...values, ...Object.fromEntries(colors) }).length === 0
    }),
  )
  expect(readable.map(({ id }) => id)).toEqual(Object.keys(ACCENTED))
})

describe('a value', () => {
  test('has two sides, or one for both', () => {
    expect(readSides('light-dark(rgb(1, 2, 3), #000)')).toEqual({
      light: 'rgb(1, 2, 3)',
      dark: '#000',
      single: false,
    })
    expect(readSides('#123')).toEqual({ light: '#123', dark: '#123', single: true })
  })

  test('takes another color in one theme only', () => {
    expect(withSide('light-dark(#111, #222)', 'dark', '#333')).toBe('light-dark(#111, #333)')
    expect(withSide('#111', 'light', '#222')).toBe('light-dark(#222, #111)')
    expect(withSide('light-dark(#111, #222)', 'dark', '#111')).toBe('#111')
  })

  test('is seen by one theme, with the colors that it points to', () => {
    const values = { '--color-accent': 'light-dark(#111111, #eeeeee)' }
    const image = 'linear-gradient(var(--color-accent), light-dark(var(--ih-accent), #222), red)'
    expect(resolve(values, image, 'light')).toBe('linear-gradient(#111111, #111111, red)')
    expect(resolve(values, image, 'dark')).toBe('linear-gradient(#eeeeee, #222, red)')
  })

  test('that points to itself ends', () => {
    expect(() =>
      resolve({ '--color-ink': 'var(--color-ink)' }, 'var(--color-ink)', 'dark'),
    ).not.toThrow()
  })

  test('that could leave its rule, or load something, never reaches the preview', () => {
    for (const value of [
      'red; } body { display: none',
      '</style><script>',
      'url(https://example.com/a.png)',
      String.raw`u\72l(https://example.com/a.png)`,
      'image-set("https://example.com/a.png" 1x)',
    ]) {
      expect(isSafe(value)).toBe(false)
      expect(previewCss({ '--background-image-page': value })).not.toContain('example.com')
    }
    expect(VARIABLES.filter(({ value }) => !isSafe(value))).toEqual([])
  })

  test('is given to the components under their own names', () => {
    const css = previewCss({
      '--color-block': '#111',
      '--radius-tag': '0px',
      '--blur-above': '9px',
    })
    for (const line of [
      '--ih-block: #111;',
      '--ih-radius-tag: 0px;',
      '--ih-blur-above: blur(9px);',
    ])
      expect(css).toContain(line)
  })
})

describe('the site', () => {
  test('can wear every theme to import, and show a sample of the default one', () => {
    const looks = [...readLooks().matchAll(/\[data-look='([\w-]+)'\]\[data-look\]/g)]
    const files = readdirSync(THEMES).map((file) => file.replace('.css', ''))
    expect(looks.map((match) => match[1])).toEqual(['default', ...files])
  })

  test('tells the Tailwind classes what is not a color, too', () => {
    const css = lookCss('glass', { '--color-block': '#111', '--radius-block': '9px' })
    for (const line of ['--ih-block: #111;', '--ih-radius-block: 9px;', ' --radius-block: 9px;'])
      expect(css).toContain(line)
    // It points to `--ih-block` in `tailwind.css`: the accent of the site would no longer reach it.
    expect(css).not.toContain('--color-block')
  })

  test('wears it from the first paint, but not in the preview of the editor', () => {
    const page = readFileSync(join(import.meta.dirname, '../apps/web/index.html'), 'utf8')
    const early = page.slice(page.indexOf('<script>'), page.indexOf('</script>'))
    const wear = (saved: string | null, search: string) => {
      const dataset: Record<string, string> = {}
      const storage = { getItem: (key: string) => (key === 'ih-site-look' ? saved : null) }
      // oxlint-disable-next-line no-new-func
      new Function('localStorage', 'location', 'document', early.replace('<script>', ''))(
        storage,
        { search },
        { documentElement: { dataset } },
      )
      return dataset.look
    }
    expect(wear('glass', '')).toBe('glass')
    expect(wear('glass', '?phone=button')).toBe('glass')
    expect(wear('glass', `?phone=${THEME_SCREEN}`)).toBeUndefined()
    expect(wear('default', '')).toBeUndefined()
    expect(wear(null, '')).toBeUndefined()
  })
})

describe('a color', () => {
  test('is read and written as a theme does', () => {
    expect(readPlain('#abc')).toEqual({ red: 170, green: 187, blue: 204, alpha: 1 })
    expect(readPlain('rgb(1 2 3 / 50%)')).toEqual({ red: 1, green: 2, blue: 3, alpha: 0.5 })
    expect(readPlain('tomato')).toBeNull()
    expect(writeColor(read('#1f6feb'))).toBe('#1F6FEB')
    expect(writeColor(read('rgba(1, 2, 3, 0.25)'))).toBe('rgb(1 2 3 / 0.25)')
  })

  test('goes to OKLCH and back', () => {
    for (const hex of ['#1F6FEB', '#FFFFFF', '#000000', '#F3E7CB', '#E0281C'])
      expect(toHex(fromOklch(toOklch(read(hex))))).toBe(hex)
  })

  test('too strong for the screen keeps its hue', () => {
    const { h } = toOklch(fromOklch({ l: 0.7, c: 0.5, h: 150 }))
    expect(Math.abs(h - 150)).toBeLessThan(2)
  })
})

const withImage = (image: string) => low({ '--background-image-page': image })

describe('the contrasts', () => {
  test('the default theme passes them all', () => {
    expect(low({})).toEqual([])
    expect(measure({}, readPlain).length).toBeGreaterThan(200)
  })

  test('a low one is found, in the theme where it is', () => {
    const found = low({ '--color-muted': 'light-dark(#999999, #A3AAAF)' })
    expect(found).toContain('muted on block, light: 2.7')
    expect(found.some((line) => line.includes('dark'))).toBe(false)
  })

  test('a transparent color is measured on what shows through it', () => {
    const values = { '--color-block': 'rgb(255 255 255 / 0.5)', '--color-ground': '#000000' }
    // Half white on black is a gray: no longer the white that a text in ink was written for.
    expect(low(values)).toContain('ok on block, light: 1.5')
  })

  test('the lights of the page count, wherever they are', () => {
    const image = 'radial-gradient(circle at 10% 10%, #FFFFFF, transparent 70%)'
    expect(withImage(image)).toContain('ink on ground, dark: 1.1')
  })

  test('a small drawing of the page is not a background, a large one is', () => {
    for (const image of [
      'radial-gradient(5px 3px at 10% 10%, #FFFFFF 55%, transparent 100%)',
      'radial-gradient(circle 40px at 10% 10%, #FFFFFF, transparent)',
      'conic-gradient(from 178deg at 50% 10%, transparent 0deg, #FFFFFF 1deg 3deg, transparent 4deg)',
    ])
      expect(withImage(image)).toEqual([])
    for (const image of [
      'radial-gradient(5px 300px at 10% 10%, #FFFFFF 55%, transparent 100%)',
      'radial-gradient(30% 40px at 10% 10%, #FFFFFF, transparent)',
      'radial-gradient(#FFFFFF, transparent)',
      'repeating-radial-gradient(5px 3px at 10% 10%, #FFFFFF, transparent)',
      'conic-gradient(from 90deg at 50% 10%, transparent 0deg, #FFFFFF 1deg 80deg, transparent 90deg)',
      'conic-gradient(transparent 0deg, #FFFFFF 1deg 3deg, transparent 4deg, #FFFFFF 90deg)',
    ])
      expect(withImage(image)).toContain('ink on ground, dark: 1.1')
  })

  test('a number is never rounded up to what it had to reach', () => {
    expect(shown(4.4999)).toBe('4.4')
  })
})

describe('the quick settings', () => {
  const HUES = [0, 45, 90, 135, 180, 225, 270, 315]

  test('a tint changes no contrast enough to lose one', () => {
    for (const hue of HUES)
      for (const strength of [0, 30, 100])
        expect({ hue, strength, low: low(tint({}, { hue, strength }, readPlain)) }).toEqual({
          hue,
          strength,
          low: [],
        })
  })

  test('a tint is read back from the theme', () => {
    const { hue, strength } = tintOf(tint({}, { hue: 200, strength: 60 }, readPlain), readPlain)
    expect(Math.abs(hue - 200)).toBeLessThan(6)
    expect(Math.abs(strength - 60)).toBeLessThan(6)
  })

  test('any main color ends up readable, in both themes', () => {
    for (const hex of ['#FFFFFF', '#000000', '#808080', '#FFEE00', '#1F6FEB', '#E0281C', '#00FF88'])
      expect({ hex, low: low(mainColor({}, read(hex), readPlain)) }).toEqual({ hex, low: [] })
  })

  test('the choices can be made in any order', () => {
    for (const hue of HUES)
      for (const hex of ['#7C3AED', '#1F6FEB', '#E0281C', '#0F766E']) {
        const values = mainColor({}, read(hex), readPlain)
        const tinted = tint(values, { hue, strength: 100 }, readPlain)
        expect({ hue, hex, low: low(tinted) }).toEqual({ hue, hex, low: [] })
      }
  })

  test('a main color that is already seen is kept as it was picked', () => {
    const { light } = readSides(mainColor({}, read('#1F6FEB'), readPlain)['--color-action'] ?? '')
    expect(light).toBe('#1F6FEB')
  })

  test('a color that is hard to read is moved just enough, in its theme only', () => {
    const values = { '--color-muted': 'light-dark(#999999, #A3AAAF)' }
    const fixed = repair(values, 'muted', 'light', readPlain)
    expect(low(fixed ?? values)).toEqual([])
    expect(readSides(fixed?.['--color-muted'] ?? '').dark).toBe('#A3AAAF')
  })

  test('a color that no lightness can save is left as it is', () => {
    // White boxes on a black page: no text is read on both.
    const values = { '--color-ground': '#000000', '--color-block': '#FFFFFF' }
    expect(repair(values, 'ink', 'light', readPlain)).toBeNull()
  })

  test('the roundness goes from square to twice as round', () => {
    expect(roundness({}, 0)['--radius-control']).toBe('0px')
    expect(roundness({}, 200)['--radius-block']).toBe('32px')
    expect(roundness({ '--radius-block': '3px' }, 100)).toEqual({})
    expect(roundnessOf(roundness({}, 50))).toBe(50)
  })
})

describe('a link', () => {
  const values = tint(
    roundness({ '--font-sans': '"明朝", serif' }, 20),
    { hue: 20, strength: 40 },
    readPlain,
  )

  test('gives back the theme it was made from', async () => {
    const code = await encodeTheme(values)
    expect(code).toMatch(/^[\w-]+$/)
    expect(code.length).toBeLessThan(3000)
    expect(await decodeTheme(code)).toEqual(values)
  })

  test('that holds something else gives nothing', async () => {
    const codes = ['', 'props', 'a/b', 'x'.repeat(30_000), await encodeTheme({})]
    expect(await Promise.all(codes.map(decodeTheme))).toEqual(codes.map(() => null))
  })

  test('only brings variables of the list, with values that are safe', async () => {
    const code = await encodeTheme({
      '--color-blok': 'red',
      '--background-image-page': 'url(https://example.com/a.png)',
      '--radius-block': '2px',
    })
    expect(await decodeTheme(code)).toEqual({ '--radius-block': '2px' })
  })

  test('that would unfold into a huge text is refused', async () => {
    const long = 'a'.repeat(200_000)
    const bytes = Bun.deflateSync(`--font-sans:${long};`)
    expect(await decodeTheme(Buffer.from(bytes).toString('base64url'))).toBeNull()
  })
})

const UNDO: Step = { type: 'undo' }
const REDO: Step = { type: 'redo' }
/** A radius, given at this time by the setting `key`. */
const radius = (px: number, at: number, key?: string): Step => ({
  type: 'set',
  values: { '--radius-block': `${px}px` },
  key,
  at,
})
/** The radius after these steps, and how many of them can be undone, and done again. */
const after = (...steps: Step[]) => {
  const { values, past, future } = steps.reduce(reduce, startWith({}))
  return [values['--radius-block'], past.length, future.length]
}

describe('the steps', () => {
  test('go back, then forth again, until another one is made', () => {
    const two = [radius(1, 0), radius(2, 0)]
    expect(after(...two, UNDO)).toEqual(['1px', 1, 1])
    expect(after(...two, UNDO, REDO)).toEqual(['2px', 2, 0])
    expect(after(...two, UNDO, radius(3, 0))).toEqual(['3px', 2, 0])
    expect(after(UNDO, REDO)).toEqual([undefined, 0, 0])
  })

  test('are one for a slider that is dragged, and another when it is taken again', () => {
    expect(after(radius(1, 0, 'a'), radius(2, 100, 'a'), radius(3, 200, 'a'))).toEqual([
      '3px',
      1,
      0,
    ])
    expect(after(radius(1, 0, 'a'), radius(2, 5000, 'a'))).toEqual(['2px', 2, 0])
    expect(after(radius(1, 0, 'a'), radius(2, 100, 'b'))).toEqual(['2px', 2, 0])
  })

  test('are only there for what changes something', () => {
    expect(after(radius(1, 0), radius(1, 5000))).toEqual(['1px', 1, 0])
    // Nor does it take away what could be done again.
    expect(after(radius(1, 0), radius(2, 0), UNDO, radius(1, 5000))).toEqual(['1px', 1, 1])
    // The quick settings know their own result by its object: a slider could no longer move.
    const values = { '--radius-block': '1px' }
    expect(reduce(startWith({ ...values }), { type: 'set', values, at: 0 }).values).toBe(values)
  })
})
