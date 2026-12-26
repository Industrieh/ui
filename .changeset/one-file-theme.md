---
'@industrieh/ui-styles': minor
---

An app can have its own theme, in one file of plain Tailwind 4. The components look the same without one.

**One file.** `@industrieh/ui-styles/theme.css` is the default theme: every variable that a theme can change, with its value and what it is for. Copy it in your app, change what you want, and import it after the styles. To change theme, replace the file.

```css
@import 'tailwindcss';
@import '@industrieh/ui-react/styles.css';
@import '@industrieh/ui-styles/tailwind.css';
@import './theme.css';
```

```css
@theme {
  --color-block: light-dark(#fffdf8, #1f1b18);
  --radius-block: 6px;
  --shadow-block: 0 2px 8px rgb(0 0 0 / 0.12);
}
```

`light-dark()` holds the color of the light theme, then the one of the dark theme. A line that is left out keeps its default value. The list is closed: colors, radii, shadows, fonts, the image behind the page, and the blur behind what opens. The spaces, the sizes and the motion are the same in every theme. An accent goes over a theme, and what the reader asks of their computer, more contrast or a high contrast theme, goes over both. It takes Tailwind 4, and it does not reach the themes of HeroUI.

**New tokens**, with the values that the components already had: `window`, `screen`, `above`, `dialog`, `toast`, `tooltip`, `backdrop` and `counter` for the colors, `radius-round`, `shadow-block`, `shadow-above` and `shadow-drawer`, `background-image-page` and `blur-above`. Each one that Tailwind knows is a class: `bg-above`, `rounded-round`, `shadow-above`, and `backdrop-blur-above` once a theme sets the blur.

To look at when you update:

- `--ih-shadow` is now `--ih-shadow-above`.
- The colors are written with `light-dark()`. Vite translates it for older browsers. An app that serves the CSS as it is needs Chrome 123, Safari 17.5 or Firefox 120.
- An app that sets `--ih-…` on `:root` still wins over the defaults. With Tailwind, write a theme instead.
