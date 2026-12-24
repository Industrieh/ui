/** The pictures of `brand/`. claude.ai keeps them apart, as uploads: the index names them by id. */
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, extname, join } from 'node:path'

import { ROOT, WORK } from './paths'

/** What was uploaded, written by hand after each upload. By file: `brand/favicon.svg`. */
export const UPLOADS: string = join(WORK, 'uploads.json')

interface Upload {
  /** Its id on claude.ai. */
  blob: string
  size: number
  type: string
  /** The sha256 of the file, to notice when the picture changes. */
  sha: string
}

const natural = new Intl.Collator('en', { numeric: true })

const filesIn = (folder: string, extension: string) =>
  readdirSync(join(ROOT, folder))
    .filter((name) => extname(name) === extension)
    .toSorted(natural.compare)
    .map((name) => `${folder}/${name}`)

/** `tile` is the size of the pictures on claude.ai. */
const GROUPS = [
  { name: 'Logo', tile: 'l', files: filesIn('brand/logo', '.svg') },
  { name: 'Icons', tile: 'm', files: ['brand/favicon.svg', ...filesIn('brand', '.png')] },
] as const

const TYPES: Record<string, string> = { '.svg': 'image/svg+xml', '.png': 'image/png' }

export interface PictureGroup {
  name: string
  tile: string
  order: string[]
  files: Record<string, { name: string; blob: string; size: number; type: string | undefined }>
}

/** The groups for the index, and the pictures that are still to upload. */
export function readPictures(): { groups: PictureGroup[]; missing: string[] } {
  const uploads: Record<string, Upload> = existsSync(UPLOADS)
    ? JSON.parse(readFileSync(UPLOADS, 'utf8'))
    : {}
  const missing: string[] = []

  const groups = GROUPS.map(({ name, tile, files }) => {
    const sent = files.flatMap((file) => {
      const bytes = readFileSync(join(ROOT, file))
      const upload = uploads[file]
      if (upload?.sha !== createHash('sha256').update(bytes).digest('hex')) {
        missing.push(file)
        return []
      }
      return [
        {
          name: basename(file),
          blob: upload.blob,
          size: bytes.length,
          type: TYPES[extname(file)],
        },
      ]
    })
    return {
      name,
      tile,
      order: sent.map((picture) => picture.name),
      files: Object.fromEntries(sent.map((picture) => [picture.name, picture])),
    }
  })
  return { groups, missing }
}
