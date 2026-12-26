/** A theme in a link. The site has no server: the link holds the whole theme, compressed. */
import { isSafe, readTheme, type Values } from './values'

/** A theme that changes everything makes a link of about 3,000 characters. */
const LONGEST_LINK = 20_000
const LONGEST_THEME = 100_000

/** Lets bytes through, up to the length of a theme: a short link can hide a very long text. */
function limit() {
  let size = 0
  return new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      size += chunk.length
      if (size > LONGEST_THEME) controller.error(new Error('too long for a theme'))
      else controller.enqueue(chunk)
    },
  })
}

async function through(
  bytes: Uint8Array<ArrayBuffer>,
  step: CompressionStream | DecompressionStream,
) {
  const stream = new Blob([bytes]).stream().pipeThrough(step).pipeThrough(limit())
  return new Uint8Array(await new Response(stream).arrayBuffer())
}

/** The end of the address: letters, digits, `-` and `_`. */
export async function encodeTheme(values: Values): Promise<string> {
  const text = Object.entries(values)
    .map(([name, value]) => `${name}:${value};`)
    .join('')
  const bytes = await through(new TextEncoder().encode(text), new CompressionStream('deflate-raw'))
  return btoa(String.fromCodePoint(...bytes))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '')
}

/**
 * The theme of a link, or null when it holds none. Anyone can write a link: what is not a variable of
 * the list is left out, and so is a value that would do more than give a look.
 */
export async function decodeTheme(code: string): Promise<Values | null> {
  if (!/^[\w-]+$/.test(code) || code.length > LONGEST_LINK) return null
  try {
    const binary = atob(code.replaceAll('-', '+').replaceAll('_', '/'))
    const bytes = Uint8Array.from(binary, (char) => char.codePointAt(0) ?? 0)
    const text = new TextDecoder().decode(
      await through(bytes, new DecompressionStream('deflate-raw')),
    )
    const { values } = readTheme(text)
    const safe = Object.entries(values).filter(([, value]) => isSafe(value))
    return safe.length > 0 ? Object.fromEntries(safe) : null
  } catch {
    return null
  }
}
