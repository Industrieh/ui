/** The page that shows a component on claude.ai: its examples, running, one below the other. */
import { join } from 'node:path'

import type { ComponentDoc } from '../../src/site/api'
import { EXAMPLES, type Page, type PageExample } from './pages'
import { classicScript, COMPONENTS, importOf, REACT } from './scripts'

/** The examples of a page that show this component, the main one first. */
function examplesOf(component: ComponentDoc, page: Page): PageExample[] {
  const shows = new RegExp(`<${component.name}[\\s/>]`)
  const showing = [page.main, ...page.more].filter((example) => shows.test(example.code))
  return showing.length > 0 ? showing : [page.main]
}

export async function previewOf(component: ComponentDoc, page: Page): Promise<string> {
  const { name } = component
  const examples = examplesOf(component, page)
  // One example alone needs no title.
  const titles = examples.length > 1 ? examples.map((example) => example.title) : []

  const code = await classicScript(
    `import { UiProvider } from '@industrieh/ui-react'
import { createRoot } from 'react-dom/client'
${examples.map(({ file }, i) => `import Example${i} from ${importOf(join(EXAMPLES, file))}`).join('\n')}

const titles = ${JSON.stringify(titles)}
const examples = [${examples.map((_, i) => `Example${i}`).join(', ')}]

createRoot(document.getElementById('root')).render(
  <UiProvider locale="en-GB">
    {examples.map((Example, i) => (
      <section key={i} className="ds-example">
        {titles[i] && <p>{titles[i]}</p>}
        <Example />
      </section>
    ))}
  </UiProvider>,
)
`,
    { ...REACT, ...COMPONENTS },
  )

  const height = Math.min(1200, 160 * examples.length)
  // claude.ai reads the first line: the group of the card, and its height.
  // Its frame then grows with what it shows: an example as tall as the window would never stop it.
  return `<!-- @dsCard group="${page.group}" height=${height} -->
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${name}</title>
<style>
body { margin: 0; background: var(--ih-ground) }
.ds-example { padding: 24px }
.ds-example + .ds-example { border-top: 1px solid var(--ih-line) }
.ds-example > p { margin: 0 0 12px; color: var(--ih-muted); font-size: 14px; font-weight: 500 }
.min-h-dvh { min-height: 0 }
</style>
</head>
<body class="ih-root">
<div id="root"></div>
<script>
${code}
</script>
</body>
</html>
`
}
