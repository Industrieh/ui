/**
 * The themes that take the accents of `accents.json`, with the name of their own color, the first
 * one to choose. Every accent has to be read on every surface of a theme: on the others some are
 * not, and these themes keep their own. A test measures it.
 */
export const ACCENTED: Readonly<Record<string, string>> = { default: 'Bone', zen: 'Indigo' }
