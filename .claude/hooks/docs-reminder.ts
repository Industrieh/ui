/**
 * Reminds Claude of the pages of the components when it finishes.
 *
 * If a component changed and its page on the site was not read again, it is sent back once to
 * do so. This script writes nothing. The test of `tests/site.test.ts` then refuses what is left.
 */
const input = (await Bun.stdin.json().catch(() => ({}))) as { stop_hook_active?: boolean }

// Already reminded: do not loop.
if (input.stop_hook_active) process.exit(0)

// Packages not installed, or a component that does not parse yet: the tests will say it better.
const reviews = await import('../../apps/web/scripts/reviews').catch(() => null)
let list = ''
try {
  if (reviews) list = reviews.describe(reviews.pending())
} catch {}

if (list) {
  console.log(
    JSON.stringify({
      decision: 'block',
      reason: `These components changed since their page on the site was last read again:\n${list}\n\nFor each one, follow docs/component-docs.md: compare the page with the component, correct what is no longer true, look at it in the site, then run \`bun run docs:review <names>\`. Never run it without reading the page. If the component is not finished, say so instead.`,
    }),
  )
}
