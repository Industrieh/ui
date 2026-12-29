# @industrieh/ui-styles

The colors, the font and the CSS of the Industrieh design system. No React, no JavaScript.

The colors, live, in every accent: https://industrieh.github.io/ui/#/foundations

React apps want [`@industrieh/ui-react`](https://www.npmjs.com/package/@industrieh/ui-react), which brings this package along.

## Install

```sh
bun add @industrieh/ui-styles@beta
# or
npm install @industrieh/ui-styles@beta
```

Keep `@beta` while the versions are betas: without it, npm gives the first one and stays there.

## What it holds

| Import                                     | Holds                                                                                      |
| ------------------------------------------ | ------------------------------------------------------------------------------------------ |
| `@industrieh/ui-styles/styles.css`         | Everything: variables, font and the `ih-…` component classes                               |
| `@industrieh/ui-styles/tailwind.css`       | The Tailwind 4 theme: `bg-block`, `text-muted`, `border-line`                              |
| `@industrieh/ui-styles/theme.css`          | The default theme, in one file: the one to copy to make another                            |
| `@industrieh/ui-styles/themes/glass.css`   | Another theme, ready to import, for an app with Tailwind 4: `glass`, `blade-runner`, `zen` |
| `@industrieh/ui-styles/accents/violet.css` | Another accent color, for one app: `violet`, `blue`, `teal`, `orchid`, `rose`              |
| `@industrieh/ui-styles/heroui.css`         | The colors, for an app on HeroUI web                                                       |
| `@industrieh/ui-styles/heroui-native.css`  | The colors, for a mobile app on HeroUI Native                                              |
| `@industrieh/ui-styles/tokens.json`        | The values, for a tool or a script                                                         |

The two HeroUI themes also exist with each accent: `heroui.violet.css`, `heroui-native.blue.css`, `heroui.teal.css` and so on.

## Use it

```css
@import 'tailwindcss';
@import '@industrieh/ui-styles/styles.css';
@import '@industrieh/ui-styles/tailwind.css';
```

```html
<html lang="en" data-theme="dark">
  <body class="ih-root">
    <button class="ih-btn ih-btn--primary">Create</button>
  </body>
</html>
```

`data-theme` is `dark` or `light`. Without it, the page follows the computer, and so do the `dark:` classes of Tailwind.

To change the look, paste a theme in your app and import it too. It is one file, in plain Tailwind 4, and `theme.css` is the default one, whole:

```css
@theme {
  --color-ground: light-dark(#f4f1ea, #14110f); /* the light theme, then the dark one */
  --radius-block: 6px;
}
```

Three are ready to import: `@industrieh/ui-styles/themes/zen.css`, plain and quiet, in slate and indigo, for the apps where people work all day; `themes/glass.css`, clear panels on a soft light; and `themes/blade-runner.css`, neon signs, pink and cyan, at night when it is dark, at dawn when it is light.

[How a theme works](https://github.com/Industrieh/ui#an-app-with-its-own-theme).

Every variable of the components starts with `--ih-`, so nothing collides with the ones of your app.

## Going further

The design rules, the gallery and how to contribute are in [the repository](https://github.com/Industrieh/ui).

## License

[MIT](LICENSE). The Barlow font is under the SIL Open Font License, included next to its files.
