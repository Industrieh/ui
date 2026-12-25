/** Reminds Claude Code of the design system on claude.ai, when it no longer shows this repository. */
import { remind } from './remind'

await remind(async () => {
  const { isBehind } = await import('../../apps/web/scripts/design-system/record')
  if (!isBehind()) return undefined
  return 'The tokens, the guidelines, the logo or the components changed since the design system on claude.ai was last updated. Follow docs/design-system.md: `bun run design-system`, send the files to the design system "Industrieh" on claude.ai, then `bun run design-system --synced`. If the change is not finished, or this session cannot reach claude.ai, say so instead.'
})
