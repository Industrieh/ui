/**
 * Smoke test of the packages **as npm users receive them**.
 *
 * The other tests check the TypeScript sources. What gets installed is something
 * else: a tarball holding the bundled `dist/`, whose internal dependency Bun
 * rewrote at pack time. A file missing from `files`, or a wrong path in
 * `exports`, passes every test and breaks there.
 *
 * So this file is plain JavaScript, and it imports the packages **by name**, as
 * an application does. It does not run from the repository itself.
 *
 * CI (the `node` job of `.github/workflows/ci.yml`) packs the packages,
 * installs the tarballs into an empty project with npm, and runs this file
 * there, once per Node version. By hand:
 *
 * ```bash
 * bun run build
 * (cd packages/ui-styles && bun pm pack --destination /tmp/packs)
 * (cd packages/ui-react && bun pm pack --destination /tmp/packs)
 * (cd packages/ui-motion && bun pm pack --destination /tmp/packs)
 * (cd packages/ui-charts && bun pm pack --destination /tmp/packs)
 * mkdir /tmp/consumer && cd /tmp/consumer
 * npm init --yes && npm install /tmp/packs/*.tgz react react-dom
 * cp <repo>/scripts/smoke.mjs . && node smoke.mjs
 * ```
 *
 * It checks that things load, not how they look.
 */

import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

import * as charts from '@industrieh/ui-charts'
import { axisOf } from '@industrieh/ui-charts/core'
import { UiMotion } from '@industrieh/ui-motion'
import * as ui from '@industrieh/ui-react'
import * as desktop from '@industrieh/ui-react/desktop'
import * as docs from '@industrieh/ui-react/docs'
import { createElement as h } from 'react'
import { renderToString } from 'react-dom/server'

const require = createRequire(import.meta.url)

/** A page with a bit of everything, drawn the way a server does. */
const page = (locale) =>
  renderToString(
    h(
      ui.UiProvider,
      { locale },
      h(desktop.WindowBar, {
        tabs: [{ id: 'a', label: 'shop' }],
        value: 'a',
        addLabel: 'Open',
        onClose: () => {},
      }),
      h(
        ui.AppBar,
        { name: 'smoke' },
        h(ui.CommandPalette, { label: 'Search the docs', items: [{ label: 'Go back' }] }),
        h(ui.ThemeSwitch),
      ),
      h(
        ui.Page,
        { title: 'Smoke' },
        h(ui.Figure, { value: 12480, label: 'visits' }),
        h(ui.Select, { label: 'Status', options: ['To do', 'Done'], defaultValue: 'Done' }),
        h(ui.Combobox, { label: 'Branch', options: ['main'] }),
        h(ui.DateField, { label: 'End', defaultValue: '2026-12-27' }),
        h(ui.Button, { variant: 'primary' }, 'Create'),
        h(ui.RadioGroup, { label: 'Machine', options: [{ value: 's', label: 'Small' }] }),
        h(ui.List, null, h(ui.ListRow, { title: 'atlas-1', onSelect: () => {} })),
        h(ui.Table, { label: 'Pages' }),
        h(ui.SideNav, {
          label: 'Settings',
          value: 'team',
          groups: [{ items: [{ id: 'team', label: 'Team', href: '/team' }] }],
        }),
        h(
          docs.Prose,
          { aside: h(docs.TableOfContents, { items: [{ id: 'secrets', title: 'Secrets' }] }) },
          h(docs.Heading, { id: 'secrets' }, 'Secrets'),
          h('p', null, 'In ', h(docs.Code, null, 'atlas.config.ts')),
          h(docs.Callout, { title: 'One at a time' }, 'The second one waits.'),
          h(docs.CodeBlock, { title: 'deploy.ts', code: "import { deploy } from 'atlas'" }),
          h(
            docs.Steps,
            null,
            h(docs.Step, { title: 'Install' }, h('p', null, 'Once.')),
            h(docs.Step, { title: 'Deploy' }),
          ),
          h(docs.Preview, { label: 'A button', code: '<Button />' }, h(ui.Button, null, 'Save')),
          h(docs.Pager, { next: { title: 'Go back', href: '/undo' } }),
          h(docs.PropsTable, {
            label: 'Options',
            rows: [{ name: 'region', type: 'string', required: true, description: 'Where.' }],
          }),
        ),
      ),
      h(
        ui.Box,
        { collapsible: true, title: 'Order', summary: 'Lint goes first', summaryTone: 'warn' },
        h(ui.SortableList, {
          label: 'Order of the steps',
          items: ['Lint', 'Tests'].map((title) => ({ id: title, title })),
          onReorder: () => {},
        }),
      ),
      h(
        ui.Setting,
        { title: 'Sync', disabled: 'Only online' },
        h(ui.Switch, { bare: true }, 'Sync'),
      ),
      h(ui.Explain, { text: 'For 30 days.' }, '42 euros'),
      h(ui.Progress, { busy: true, label: 'Counting' }),
      h(ui.SubNav, { label: 'Reports', items: [{ label: 'Visits', href: '/visits' }] }),
      h(charts.BarChart, {
        label: 'Visits by day',
        labels: ['Mon', 'Tue'],
        series: [{ name: 'Visits', values: [8, 31] }],
        caption: (place) => `day ${place + 1}`,
      }),
      h(charts.LineChart, {
        label: 'Visits',
        dates: ['2026-12-30', '2026-12-31'],
        series: [{ name: 'shop', values: [4, 5] }],
      }),
      h(charts.PartsChart, { label: 'Orders', parts: [{ label: 'Paid orders', value: 3 }] }),
      h(charts.Sparkline, { label: 'Trend', values: [1, 2] }),
      h(ui.TabBar, { items: [{ label: 'Home', icon: 'home', href: '/' }] }),
      h(ui.ScreenBar, { title: 'Move a site', onClose: () => {} }),
      h(ui.StepNav, { label: 'Move a site', items: [{ label: 'Site', current: true }] }),
      h(ui.ActionBar, { onBack: () => {}, action: h(ui.Button, null, 'Next') }, '1 of 2'),
      h(ui.Footer, { links: [{ label: 'Legal', href: '/legal' }] }, 'MIT license'),
    ),
  )

const checks = {
  'the tarballs fit together': () => {
    // npm installs a second, nested copy of `ui-styles`, or of `ui-react`, when the range written
    // into another package does not accept the one packed next to it.
    for (const name of ['ui-react', 'ui-motion', 'ui-charts']) {
      const nested = join('node_modules', '@industrieh', name, 'node_modules', '@industrieh')
      assert.ok(!existsSync(nested), `${name} brought its own copy of another package`)
    }
  },

  'every stylesheet is there, with the files it points at': () => {
    const sheets = [
      '@industrieh/ui-styles/styles.css',
      '@industrieh/ui-styles/tailwind.css',
      '@industrieh/ui-styles/theme.css',
      '@industrieh/ui-styles/themes/blade-runner.css',
      '@industrieh/ui-styles/themes/glass.css',
      '@industrieh/ui-styles/themes/zen.css',
      '@industrieh/ui-styles/heroui.css',
      '@industrieh/ui-styles/heroui.violet.css',
      '@industrieh/ui-styles/heroui-native.css',
      '@industrieh/ui-styles/heroui-native.violet.css',
      '@industrieh/ui-styles/accents/violet.css',
      '@industrieh/ui-motion/styles.css',
    ]
    const seen = new Set()
    const visit = (file) => {
      if (seen.has(file)) return
      seen.add(file)
      const css = readFileSync(file, 'utf8')
      assert.ok(css.length > 0, `${file} is empty`)
      for (const [, target] of css.matchAll(/(?:@import |url\()"(\.[^"]+)"/g)) {
        const next = join(dirname(file), target)
        assert.ok(existsSync(next), `${file} points at ${target}, which is missing`)
        if (next.endsWith('.css')) visit(next)
      }
    }
    for (const sheet of sheets) visit(require.resolve(sheet))
    assert.ok(
      readFileSync(require.resolve('@industrieh/ui-react/styles.css'), 'utf8').includes(sheets[0]),
    )
    assert.ok(require('@industrieh/ui-styles/tokens.json').color.tokens.length > 0)
  },

  'what the charts compute needs nothing else': () => {
    assert.deepEqual(axisOf([0, 21]).ticks, [0, 10, 20, 30])
  },

  'the motion waits for the browser': () => {
    assert.equal(renderToString(h(UiMotion)), '')
  },

  'the components render on a server, in both languages': () => {
    const en = page('en-GB')
    const written = ['ih-btn--primary', 'Create', '12,480', 'Close shop']
    written.push('Search the docs', 'Ctrl K', 'Dark or light', 'ih-fold__button', 'MIT license')
    written.push('ih-radio', 'ih-row__button', 'ih-table', 'ih-screenbar', 'ih-stepnav', '1 of 2')
    written.push('Lint goes first', 'Move down, Lint', 'Only online', 'ih-explain', 'ih-tabbar')
    written.push('ih-progress__run', 'ih-nav--tabs')
    written.push('<b>31</b>', 'day 2', 'Paid orders', 'Trend, from 1 to 2')
    // From `/docs`: the words of the code have their colors, which come from a dependency.
    written.push('One at a time', 'Copy deploy.ts', 'ih-code__keyword', 'ih-code__string')
    written.push('On this page', 'href="#secrets"', 'ih-inline-code', 'ih-props')
    written.push('ih-step__title', 'ih-preview__stage', 'Go back, next page')
    for (const text of written) {
      assert.ok(en.includes(text), `"${text}" is missing from the page`)
    }
    const fr = page('fr-FR')
    for (const text of [
      'Fermer shop',
      'Sombre ou clair',
      'Descendre, Lint',
      'Sur cette page',
      'obligatoire',
      'page suivante',
      'Trend, de 1',
    ]) {
      assert.ok(fr.includes(text), `"${text}" is missing from the page in French`)
    }
  },
}

let failed = 0
for (const [name, run] of Object.entries(checks)) {
  try {
    run()
    console.log(`✓ ${name}`)
  } catch (error) {
    failed += 1
    console.error(`✗ ${name}\n  ${error.message}`)
  }
}

console.log(
  failed > 0 ? `\n✗ ${failed} check(s) failed` : `\n✦ all good on Node ${process.version}`,
)
process.exit(failed > 0 ? 1 : 0)
