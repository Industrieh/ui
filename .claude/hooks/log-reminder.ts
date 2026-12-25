/** Reminds Claude Code of the log, when files changed and `docs/LOGS.md` did not. */
import { remind } from './remind'

const LOG = 'docs/LOGS.md'

/** What git answers, line by line. Nothing when it cannot: there is no `origin/main`, for example. */
const git = (...args: string[]): string[] =>
  Bun.spawnSync(['git', ...args], { cwd: process.env.CLAUDE_PROJECT_DIR ?? process.cwd() })
    .stdout.toString()
    .split('\n')
    .filter(Boolean)

await remind(() => {
  /** The files that changed since a commit, committed or not. */
  const changedSince = (commit: string) => [
    ...git('diff', '--name-only', commit),
    ...git('ls-files', '--others', '--exclude-standard'),
  ]
  // What is not committed yet, then the whole branch: a change can be committed before this runs.
  const forgotten = ['HEAD', ...git('merge-base', 'HEAD', 'origin/main')]
    .map(changedSince)
    .some((files) => files.length > 0 && !files.includes(LOG))
  if (!forgotten) return undefined
  return `Files changed without a trace in ${LOG}. Add a dated entry at the top of the log, in English (request, what was done, what was checked, what is left). If a choice was made, add it to docs/decisions.md. If the change does not deserve a trace, say so in one sentence.`
})
