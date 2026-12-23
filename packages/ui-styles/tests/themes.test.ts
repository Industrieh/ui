import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { accents, heroui, herouiColors, palette, tokensCss, type Theme } from '../scripts/themes.ts'

const THEMES: Theme[] = ['dark', 'light']
const ACCENTS = [undefined, ...Object.keys(accents)]

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)) as [
    number,
    number,
    number,
  ]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].toSorted((x, y) => y - x) as [number, number]
  return (light + 0.05) / (dark + 0.05)
}

describe.each(THEMES)('%s theme', (theme) => {
  describe.each(ACCENTS)('accent %s', (accent) => {
    const c = palette(theme, accent)

    test.each([
      ['ink', 'ground'],
      ['ink', 'block'],
      ['muted', 'ground'],
      ['muted', 'block'],
      ['muted', 'head'],
      ['accent', 'block'],
      ['on-action', 'action'],
      ['on-action', 'action-hover'],
      ['ok', 'block'],
      ['warn', 'block'],
      ['danger', 'block'],
      ['on-danger', 'danger'],
    ])('%s is readable on %s', (text, ground) => {
      expect(contrast(c[text]!, c[ground]!)).toBeGreaterThanOrEqual(4.5)
    })

    test('field outlines are visible', () => {
      expect(contrast(c.control!, c.well!)).toBeGreaterThanOrEqual(3)
    })

    test.each([
      'accent',
      'default',
      'success',
      'warning',
      'danger',
      'surface',
      'overlay',
      'segment',
    ])('HeroUI: text is readable on %s', (name) => {
      const h = herouiColors(theme, accent)
      expect(contrast(h[`${name}-foreground`]!, h[name]!)).toBeGreaterThanOrEqual(4.5)
    })
  })
})

test('components hard-code no color, except shadows and the dialog backdrop', () => {
  const css = readFileSync(join(import.meta.dir, '../src/components.css'), 'utf8')
  expect(css.match(/#[0-9a-f]{3,8}\b/gi) ?? []).toEqual([])
  const shadows = css.match(/[^;{]*rgb\([^;}]*/g) ?? []
  expect(shadows.filter((rule) => !/^(box-shadow|background:rgb\(6 8 10)/.test(rule))).toEqual([])
})

test('every variable in use exists', () => {
  const css = readFileSync(join(import.meta.dir, '../src/components.css'), 'utf8')
  const defined = tokensCss()
  const used = new Set([...css.matchAll(/var\((--ih-[\w-]+)/g)].map((m) => m[1]!))
  expect([...used].filter((name) => !defined.includes(`${name}:`))).toEqual([])
})

test('a token is only changed under its full name', () => {
  const css = readFileSync(join(import.meta.dir, '../src/components.css'), 'utf8')
  const set = [...css.matchAll(/[{;]\s*--([\w-]+):/g)].map((m) => m[1]!)
  const defined = tokensCss()
  expect(set.filter((name) => defined.includes(`--ih-${name}:`))).toEqual([])
  // On a phone, the controls are taller.
  expect(css).toContain('.ih-root{--ih-control-height:var(--ih-control-height-touch)}')
})

test('an accent never touches the state colors', () => {
  for (const { dark, light } of Object.values(accents)) {
    const names = new Set([...Object.keys(dark), ...Object.keys(light)])
    expect([...names].toSorted()).toEqual(['accent', 'action', 'action-hover', 'on-action'])
  }
})

test('the HeroUI theme of an app keeps its accent', () => {
  expect(heroui('violet')).toContain(`--accent: ${accents.violet!.dark.action}`)
})
