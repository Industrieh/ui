/**
 * Reminds Claude of the design system on claude.ai when it finishes.
 *
 * If what it is built from changed since it was last sent, Claude is sent back once to send it
 * again, as `docs/design-system.md` says. This script writes nothing.
 */
const input = (await Bun.stdin.json().catch(() => ({}))) as { stop_hook_active?: boolean }

// Already reminded: do not loop.
if (input.stop_hook_active) process.exit(0)

let behind = false
try {
  const sync = await import('../../apps/web/scripts/design-system')
  behind = sync.behind()
} catch {
  process.exit(0)
}

if (behind) {
  console.log(
    JSON.stringify({
      decision: 'block',
      reason:
        'The tokens, the guidelines, the logo or the components changed since the design system on claude.ai was last updated. Follow docs/design-system.md: `bun run design-system`, send the files to the design system "Industrieh" on claude.ai, then `bun run design-system --synced`. If the change is not finished, or this session cannot reach claude.ai, say so instead.',
    }),
  )
}
