import { expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const read = (path: string) => readFileSync(join(root, path), 'utf8')

test('the READMEs install the version that was published last', () => {
  // The betas are published under `beta`: without the tag, npm gives an older version.
  const pre = existsSync(join(root, '.changeset/pre.json'))
    ? (JSON.parse(read('.changeset/pre.json')) as { mode: string; tag: string })
    : undefined
  const tag = pre?.mode === 'pre' ? `@${pre.tag}` : ''

  for (const path of ['README.md', 'packages/ui-react/README.md', 'packages/ui-styles/README.md']) {
    const commands = read(path).match(/^(?:bun add|npm install) @industrieh.*$/gm) ?? []
    expect(commands).toHaveLength(2)
    const names = commands.flatMap((command) => command.match(/@industrieh\/\S+/g) ?? [])
    expect(names.map((name) => name.replace(/^@industrieh\/ui-(react|styles)/, ''))).toEqual(
      names.map(() => tag),
    )
  }
})
