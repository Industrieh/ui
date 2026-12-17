# Industrieh UI

Le design system de toutes les apps Industrieh : couleurs, règles, logo et composants. **Ce dépôt est la source de vérité du design.**

> Rien n'est encore publié. Les étapes d'installation ci-dessous serviront à la première version.

| Paquet                  | Contient                                                                                                     |
| ----------------------- | ------------------------------------------------------------------------------------------------------------ |
| `@industrieh/ui-react`  | Les composants web, pour React. `/desktop` ajoute la barre de fenêtre et l'écran d'ouverture des apps Tauri. |
| `@industrieh/ui-styles` | Les couleurs, la police, le CSS, le thème Tailwind et les thèmes HeroUI. Sans React.                         |

`apps/web` est la galerie : chaque composant, en clair et en sombre. `brand` contient le logo et les icônes.

Pour savoir où on en est : [le journal](docs/LOGS.md).

## Utiliser les composants dans une app

Les paquets sont privés, sur GitHub Packages.

### 1. Une seule fois sur ton ordinateur

GitHub demande une clé pour lire un paquet privé.

1. Crée une clé sur <https://github.com/settings/tokens/new> (type « classic »), avec la seule case `read:packages`.
2. Ajoute cette ligne au fichier `~/.npmrc`, avec ta clé :

```
//npm.pkg.github.com/:_authToken=TA_CLÉ
```

Cette clé reste sur ton ordinateur. Ne la mets jamais dans un dépôt.

### 2. Une seule fois par app

Crée un fichier `.npmrc` à la racine de l'app :

```
@industrieh:registry=https://npm.pkg.github.com
```

Puis installe :

```sh
bun add @industrieh/ui-react @industrieh/ui-styles
```

`npm add` marche aussi.

Attention : avec cette ligne, tous les paquets `@industrieh` sont cherchés sur GitHub Packages. `@industrieh/starmap`, qui est sur npm, n'y est pas. Une app qui a besoin des deux demande de publier aussi starmap sur GitHub Packages.

### 3. Dans le code

```css
/* Avec Tailwind 4 */
@import 'tailwindcss';
@import '@industrieh/ui-react/styles.css';
@import '@industrieh/ui-styles/tailwind.css';
```

```html
<html data-theme="dark">
  <body class="ih-root">
```

```tsx
import { Box, Button, Page, UiProvider } from '@industrieh/ui-react'
import { WindowBar } from '@industrieh/ui-react/desktop' // apps Tauri seulement

;<UiProvider locale="fr-FR">
  <Page title="Tickets" action={<Button variant="primary">Créer un ticket</Button>}>
    <Box title="Sprint 1">…</Box>
  </Page>
</UiProvider>
```

- **Thème** : `data-theme="dark"` ou `"light"` sur `<html>`. Sans lui, l'app suit l'ordinateur.
- **Langue** : `UiProvider` règle les mots des composants et l'ordre des dates. Français et anglais.
- **Tailwind** : `bg-block`, `text-muted`, `border-line`, `rounded-control`… suivent la charte.
- **Sans Tailwind** : `@industrieh/ui-react/styles.css` suffit.

### Une app avec son propre accent

La charte autorise une couleur d'accent par app. Les gris, les états et les formes ne changent pas.

```css
@import '@industrieh/ui-react/styles.css';
@import '@industrieh/ui-styles/accents/violet.css';
```

Les accents sont dans `packages/ui-styles/accents.json`. Les tests refusent un accent qui ne se lit pas.

### Une app sur HeroUI

Pour lui donner les couleurs de la charte sans réécrire ses écrans :

| App                            | À importer après les styles de HeroUI                                    |
| ------------------------------ | ------------------------------------------------------------------------ |
| Web, `@heroui/styles`          | `@industrieh/ui-styles/heroui.css`, ou `heroui.violet.css`               |
| Mobile, `heroui-native/styles` | `@industrieh/ui-styles/heroui-native.css`, ou `heroui-native.violet.css` |

### Dans une CI, Docker ou EAS

Même principe : la ligne `@industrieh:registry=…` est dans le dépôt, la clé vient d'un secret.

```
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

Sur GitHub Actions, aucune clé à créer : `GITHUB_TOKEN` suffit une fois l'app autorisée dans la page du paquet, « Package settings », « Manage Actions access ».

## Travailler sur les composants

Il faut Bun 1.4.5.

```sh
bun install
bun run dev      # la galerie, sur http://localhost:5173
bun run check    # format, code, types et tests : à lancer avant de pousser
```

## Changer le design

1. Une couleur ou une taille : `packages/ui-styles/tokens.json`. Une règle : `docs/charte.md`. Un composant : `packages/ui-react`.
2. Regarde le résultat dans la galerie, puis lance `bun run check`.
3. Lance `bun run changeset` et dis ce qui change, en une phrase.
4. Note-le dans `docs/LOGS.md`, et dans `docs/decisions.md` si c'est un choix.

## Publier une version

En pause pour le moment. Quand ce sera utile :

1. Sur GitHub, onglet Actions, « Release », « Run workflow ». Une pull request « Nouvelle version » s'ouvre.
2. Fusionne-la, puis relance « Release » : les paquets partent sur GitHub Packages.
3. Dans une app : `bun add @industrieh/ui-react@latest @industrieh/ui-styles@latest`.

Réglage à faire une fois, pour que GitHub puisse ouvrir cette pull request : Settings, Actions, General, « Allow GitHub Actions to create and approve pull requests », dans l'organisation puis dans le dépôt.

## Pour aller plus loin

- [La charte](docs/charte.md) : les règles de design.
- [Les décisions](docs/decisions.md) : pourquoi c'est fait comme ça.
- [Le journal](docs/LOGS.md) : ce qui a été fait, et ce qui reste à faire.
- [La méthode](docs/methode.md) : travailler un écran avec Claude.
