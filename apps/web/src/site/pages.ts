import type { Route } from './route'

/** The pages of the bar, in order. */
export const PAGES: Record<Route['page'], string> = {
  home: 'Overview',
  start: 'Get started',
  foundations: 'Foundations',
  components: 'Components',
  theme: 'Theme editor',
}

/** The parts of "Get started", by their id: the page and the search show the same titles. */
export const START = {
  router: 'With a client router',
  'dark-or-light': 'Dark or light',
  accent: 'An accent for your app',
  theme: 'A theme of your own',
  motion: 'Motion, for the apps that want it',
  charts: 'Charts',
  desktop: 'Desktop apps',
  docs: 'A page to read',
  logo: 'Your own logo',
  'without-react': 'Without React',
  heroui: 'On HeroUI',
}

export const FOUNDATIONS = {
  color: 'Color',
  text: 'Text',
  radius: 'Radius',
  shadow: 'Shadows and effects',
  space: 'Space',
  sizes: 'Sizes and motion',
  icons: 'Icons',
  accessibility: 'Accessibility',
  theme: 'The default theme',
}

/** The parts of the page of a component. */
export const REFERENCE = {
  usage: 'When to use it',
  examples: 'Examples',
  props: 'Props',
  keyboard: 'Keyboard',
  accessibility: 'Accessibility and tips',
}
