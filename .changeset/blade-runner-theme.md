---
'@industrieh/ui-styles': minor
---

A theme to import, Blade Runner 2042. When it is dark, a street of Los Angeles in the rain. When it is light, a farm under a gray sky, and its yellow tent. Square corners, orange and cyan at night, black and yellow by day.

```css
@import 'tailwindcss';
@import '@industrieh/ui-react/styles.css';
@import '@industrieh/ui-styles/tailwind.css';
@import '@industrieh/ui-styles/themes/blade-runner-2042.css';
```

The default theme does not change, and an app that does not import this one gets nothing of it. Like any theme, it takes Tailwind 4. The background is drawn in CSS, without an image to load.
