import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const HOOKS = join(import.meta.dirname, '../.claude/hooks')

/** What a hook answers, from what Claude Code gives it and from the code that looks for a reason. */
function answer(input: string, reason: string): string {
  const hook = Bun.spawnSync(
    ['bun', '-e', `import { remind } from './remind'\nawait remind(() => ${reason})`],
    { cwd: HOOKS, stdin: Buffer.from(input) },
  )
  expect(hook.exitCode).toBe(0)
  return hook.stdout.toString().trim()
}

test('a hook sends Claude Code back once, and only for a reason', () => {
  expect(JSON.parse(answer('{}', "'Read the page.'"))).toEqual({
    decision: 'block',
    reason: 'Read the page.',
  })
  expect(answer('{"stop_hook_active":true}', "'Read the page.'")).toBe('')
  expect(answer('{}', 'undefined')).toBe('')
})

test('a hook that fails lets Claude Code finish', () => {
  expect(answer('{}', "{ throw new Error('not installed') }")).toBe('')
})

describe('the reminder of the log', () => {
  let folder: string

  const git = (...args: string[]) => {
    const { exitCode, stderr } = Bun.spawnSync(
      ['git', '-c', 'user.name=Test', '-c', 'user.email=test@example.com', ...args],
      { cwd: folder },
    )
    expect(stderr.toString() + exitCode).toEndWith('0')
  }
  const write = (file: string) => writeFileSync(join(folder, file), `${Math.random()}`)
  const commit = () => {
    git('add', '.')
    git('commit', '--quiet', '--no-gpg-sign', '--message', 'Change')
  }
  const reminds = () =>
    Bun.spawnSync(['bun', join(HOOKS, 'log-reminder.ts')], {
      env: { ...process.env, CLAUDE_PROJECT_DIR: folder },
      stdin: Buffer.from('{}'),
    })
      .stdout.toString()
      .includes('docs/LOGS.md')

  // A branch that starts from `main`, as on GitHub.
  beforeEach(() => {
    folder = mkdtempSync(join(tmpdir(), 'hooks-'))
    mkdirSync(join(folder, 'docs'))
    git('init', '--quiet')
    write('code.ts')
    write('docs/LOGS.md')
    commit()
    git('update-ref', 'refs/remotes/origin/main', 'HEAD')
  })
  afterEach(() => rmSync(folder, { recursive: true }))

  test('nothing changed, nothing to say', () => {
    expect(reminds()).toBe(false)
  })

  test('a change without its trace, committed or not', () => {
    write('new.ts')
    expect(reminds()).toBe(true)
    commit()
    expect(reminds()).toBe(true)
  })

  test('a change with its trace, committed or not', () => {
    write('code.ts')
    write('docs/LOGS.md')
    expect(reminds()).toBe(false)
    commit()
    expect(reminds()).toBe(false)
    // The next one needs its own.
    write('code.ts')
    expect(reminds()).toBe(true)
  })

  test('without the main branch of GitHub, only what is not committed counts', () => {
    git('update-ref', '-d', 'refs/remotes/origin/main')
    write('code.ts')
    expect(reminds()).toBe(true)
    commit()
    expect(reminds()).toBe(false)
  })
})
