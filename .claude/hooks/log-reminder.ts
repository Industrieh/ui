/**
 * Reminds Claude of the log when it finishes.
 *
 * If it changed the repository without writing in `docs/LOGS.md`, it is sent back once
 * to do so. This script reads the state of git and writes nothing.
 */
const input = (await Bun.stdin.json().catch(() => ({}))) as { stop_hook_active?: boolean }

// Already reminded: do not loop.
if (input.stop_hook_active) process.exit(0)

const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd()
const status = Bun.spawnSync(['git', 'status', '--porcelain', '--untracked-files=all'], {
  cwd: root,
})
if (status.exitCode !== 0) process.exit(0)

const changed = status.stdout
  .toString()
  .split('\n')
  .filter(Boolean)
  .map((line) => line.slice(3))

if (changed.length > 0 && !changed.includes('docs/LOGS.md')) {
  console.log(
    JSON.stringify({
      decision: 'block',
      reason:
        'Files changed without a trace in docs/LOGS.md. Add a dated entry at the top of the log, in English (request, what was done, what was checked, what is left). If a choice was made, add it to docs/decisions.md. If the change does not deserve a trace, say so in one sentence.',
    }),
  )
}
