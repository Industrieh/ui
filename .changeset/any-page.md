---
'@industrieh/ui-react': minor
'@industrieh/ui-styles': minor
---

`CommandPalette`: any page or action of the app, by typing a part of its name.

```tsx
<AppBar name="atlas">
  <CommandPalette
    label="Search the docs"
    items={[
      { label: 'Install', href: '/install' },
      { label: 'With npm', detail: 'Install', href: '/install#npm', searchOnly: true },
    ]}
  />
</AppBar>
```

It is a button for the bar, only an icon on a phone, and it answers to Ctrl K, or Cmd K on a Mac: if your app gives this key to something else, change one of the two. The words are found in any order, without accents or capitals, and the best answer comes first. `searchOnly` keeps an item out of the list until something is typed. With `onSearch`, the app searches by itself, on a server for example.

Without React, the classes are `ih-palette-button` and `ih-palette`.
