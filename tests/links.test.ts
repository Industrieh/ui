import { expect, test } from 'bun:test'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const root = join(import.meta.dirname, '..')

/** A document, without its blocks of code: a `#` starts a comment there. */
const read = (path: string) => readFileSync(path, 'utf8').replaceAll(/^```.*?^```/gms, '')

/** The address GitHub gives to each title: "A new component" is at `#a-new-component`. */
const anchors = (path: string) =>
  [...read(path).matchAll(/^#+ (.+)$/gm)].map(([, title]) =>
    title!
      .toLowerCase()
      .replaceAll(/[^\p{L}\p{N}_ -]/gu, '')
      .replaceAll(' ', '-'),
  )

test('a link from a document to another leads to a file and a title that exist', () => {
  const documents = ['*.md', 'docs/*.md', 'brand/*.md', 'packages/*/*.md'].flatMap((glob) => [
    ...new Bun.Glob(glob).scanSync(root),
  ])
  const links = documents.flatMap((document) =>
    // Everything but a full address, `https:` or `mailto:`.
    [...read(join(root, document)).matchAll(/\]\((?!\w+:)([^)]+)\)/g)].map(([, to]) => ({
      document,
      to: to!,
    })),
  )
  expect(links.length).toBeGreaterThan(30)

  const broken = links.filter(({ document, to }) => {
    const [path, anchor] = to.split('#')
    const target = join(root, path ? join(dirname(document), path) : document)
    return !existsSync(target) || (anchor && !anchors(target).includes(anchor))
  })
  expect(broken).toEqual([])
})
