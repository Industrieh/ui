/** What a search looks at. */
export interface Searchable {
  label: string
  detail?: string
  group?: string
  keywords?: string[]
  searchOnly?: boolean
}

/** An item, with its place in the list of the app. */
export interface Found<T> {
  id: number
  item: T
}

/** What is under one title. Without a title: what has no group. */
export interface Group<T> {
  title: string | undefined
  items: T[]
}

export interface Results<T> {
  /** The groups, in the order of their best item. */
  groups: Group<Found<T>>[]
  /** How many are left out. */
  more: number
}

/** What a reader can go through. Past that, one more letter goes faster. */
const MOST = 50

/** What a keyboard writes another way: two letters tied together, the apostrophe of a printer. */
const TYPED: Record<string, string> = {
  '\u0153': 'oe',
  '\u00E6': 'ae',
  '\u00DF': 'ss',
  '\u2019': "'",
}
const PRINTED = new RegExp(`[${Object.keys(TYPED).join('')}]`, 'g')

/** As most people type it: without its capitals, its accents or its signs of a printer. */
const plain = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(PRINTED, (sign) => TYPED[sign] ?? sign)

/** Whether a part of a text is typed. */
export const isIn = (text: string, typed: string): boolean => plain(text).includes(plain(typed))

/** The words that are typed. A dash or a slash parts them too: `date-field` finds `DateField`. */
const wordsOf = (text: string): string[] =>
  plain(text)
    .split(/[\s/_-]+/)
    .filter(Boolean)

/** Where each word of a name starts: twice in `DateField`. */
const startsOf = (name: string): string[] =>
  plain(name.replace(/(\p{Ll})(\p{Lu})/gu, '$1 $2')).split(/[^\p{L}\p{N}]+/u)

/** How well an item answers. Every word has to be somewhere, in any order: 0 when one is not. */
function scoreOf({ label, detail, group, keywords = [] }: Searchable, words: string[]): number {
  const name = plain(label)
  const starts = startsOf(label)
  const others = keywords.map(plain)
  const around = plain(`${group ?? ''} ${detail ?? ''}`)
  const scoreOfWord = (word: string): number => {
    if (name.startsWith(word)) return 5
    if (starts.some((start) => start.startsWith(word))) return 4
    if (name.includes(word)) return 3
    if (others.some((other) => other.includes(word))) return 2
    return around.includes(word) ? 1 : 0
  }
  const scores = words.map(scoreOfWord)
  return scores.includes(0) ? 0 : scores.reduce((sum, score) => sum + score, 0)
}

/** The items that answer a text, the best first. Without a text, the ones to start from. */
export function search<T extends Searchable>(items: T[], text: string): Found<T>[] {
  const all = items.map((item, id) => ({ id, item }))
  const words = wordsOf(text)
  if (words.length === 0) return all.filter(({ item }) => !item.searchOnly)
  const asked = plain(text.trim())
  return all
    .map((found) => ({ ...found, score: scoreOf(found.item, words) }))
    .filter(({ score }) => score > 0)
    .toSorted(
      (a, b) =>
        b.score - a.score ||
        // A page comes before a part of a page of the same name.
        Number(a.item.searchOnly ?? false) - Number(b.item.searchOnly ?? false) ||
        Number(plain(b.item.label) === asked) - Number(plain(a.item.label) === asked),
    )
    .map(({ id, item }) => ({ id, item }))
}

/** Under the title of its group, in the order of the list. A group does not have to be in one piece. */
export function groupsOf<T>(items: T[], titleOf: (item: T) => string | undefined): Group<T>[] {
  const groups = new Map<string | undefined, T[]>()
  for (const item of items) {
    const title = titleOf(item) || undefined
    const group = groups.get(title)
    if (group) group.push(item)
    else groups.set(title, [item])
  }
  return [...groups].map(([title, held]) => ({ title, items: held }))
}

/** The first ones, under the title of their group. */
export const inGroups = <T extends Searchable>(found: Found<T>[]): Results<T> => ({
  groups: groupsOf(found.slice(0, MOST), ({ item }) => item.group),
  more: Math.max(0, found.length - MOST),
})
