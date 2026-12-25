/** What the hooks that run when Claude Code finishes have in common. */

/** Sends Claude Code back to work, once, with what `reason` gives. Nothing to say, and it finishes. */
export async function remind(
  reason: () => string | undefined | Promise<string | undefined>,
): Promise<void> {
  const input = (await Bun.stdin.json().catch(() => ({}))) as { stop_hook_active?: boolean }
  // Already sent back: do not loop.
  if (input.stop_hook_active) return
  try {
    const text = await reason()
    if (text) console.log(JSON.stringify({ decision: 'block', reason: text }))
  } catch {
    // The packages are not installed, or a component does not parse yet: the tests will say it better
    // than a hook that blocks.
  }
}
