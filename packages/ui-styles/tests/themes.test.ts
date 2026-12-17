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

describe.each(THEMES)('thème %s', (theme) => {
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
    ])('%s se lit sur %s', (text, ground) => {
      expect(contrast(c[text]!, c[ground]!)).toBeGreaterThanOrEqual(4.5)
    })

    test('le contour des champs se voit', () => {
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
    ])('HeroUI : le texte se lit sur %s', (name) => {
      const h = herouiColors(theme, accent)
      expect(contrast(h[`${name}-foreground`]!, h[name]!)).toBeGreaterThanOrEqual(4.5)
    })
  })
})

test('les composants n’écrivent aucune couleur en dur, sauf les ombres et le voile d’un dialogue', () => {
  const css = readFileSync(join(import.meta.dir, '../src/components.css'), 'utf8')
  expect(css.match(/#[0-9a-f]{3,8}\b/gi) ?? []).toEqual([])
  const shadows = css.match(/[^;{]*rgb\([^;}]*/g) ?? []
  expect(shadows.filter((rule) => !/^(box-shadow|background:rgb\(6 8 10)/.test(rule))).toEqual([])
})

test('toutes les variables utilisées existent', () => {
  const css = readFileSync(join(import.meta.dir, '../src/components.css'), 'utf8')
  const defined = tokensCss()
  const used = new Set([...css.matchAll(/var\((--ih-[\w-]+)/g)].map((m) => m[1]!))
  expect([...used].filter((name) => !defined.includes(`${name}:`))).toEqual([])
})

test('un accent ne touche jamais aux couleurs d’état', () => {
  for (const { dark, light } of Object.values(accents)) {
    const names = new Set([...Object.keys(dark), ...Object.keys(light)])
    expect([...names].toSorted()).toEqual(['accent', 'action', 'action-hover', 'on-action'])
  }
})

test('le thème HeroUI d’une app garde son accent', () => {
  expect(heroui('violet')).toContain(`--accent: ${accents.violet!.dark.action}`)
})
