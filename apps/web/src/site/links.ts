export const REPO = 'https://github.com/Industrieh/ui'

/** This site, as it was at the last release. */
export const SITE = 'https://industrieh.github.io/ui/'

/** A file of the repository. */
export const source = (path: string): string => `${REPO}/blob/main/${path}`

export const npm = (name: string): string => `https://www.npmjs.com/package/${name}`
