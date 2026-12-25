/**
 * Reminds Claude Code of the pages of the components, when one changed and its page was not read
 * again. The test of `tests/site.test.ts` then refuses what is left.
 */
import { remind } from './remind'

await remind(async () => {
  const { describe, pending } = await import('../../apps/web/scripts/reviews')
  const list = describe(pending())
  if (!list) return undefined
  return `These components changed since their page on the site was last read again:\n${list}\n\nFor each one, follow docs/component-docs.md: compare the page with the component, correct what is no longer true, look at it in the site, then run \`bun run docs:review <names>\`. Never run it without reading the page. If the component is not finished, say so instead.`
})
