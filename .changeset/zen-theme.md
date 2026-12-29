---
'@industrieh/ui-styles': minor
---

A theme to import, Zen, for the apps where people work all day. Plain surfaces, thin lines, small corners, the font of the computer, and a single color, an indigo, for the action and for what is chosen. Dark is a deep slate, just short of black. Light is white on a pale gray.

```css
@import 'tailwindcss';
@import '@industrieh/ui-react/styles.css';
@import '@industrieh/ui-styles/tailwind.css';
@import '@industrieh/ui-styles/themes/zen.css';
```

The five accents go over it, for an app that wants another color than the indigo: import `accents/teal.css`, for instance, after the theme.

The default theme does not change, and an app that does not import this one gets nothing of it. Like any theme, it takes Tailwind 4.
