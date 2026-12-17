# Journal

Ce qui a été fait, jour par jour, le plus récent en haut. Les choix et leurs raisons sont dans [decisions.md](decisions.md).

## Où on en est

| Sujet                   | État                                     |
| ----------------------- | ---------------------------------------- |
| Charte                  | Validée, version nette et pastel         |
| `ui-styles`, `ui-react` | Prêts et testés, **pas publiés**         |
| `ui-native`             | Pas commencé, seul son thème existe      |
| Orbit                   | Maquettes faites, code pas encore changé |
| Autres apps             | Pas commencé                             |

### À faire

- [ ] Passer Orbit sur `@industrieh/ui-react`. Choisir d'abord comment l'installer tant que rien n'est publié.
- [ ] Dessiner la page Releases d'Orbit.
- [ ] Essayer les composants dans une vraie fenêtre Tauri.
- [ ] Remettre la charte de claude.ai à jour depuis ce dépôt : il lui manque Combobox, DateField, Tooltip, le nouveau Select et l'accent violet.
- [ ] Créer `ui-native` avec WargameApp. Les boutons HeroUI y gardent leur forme en pilule : à régler à ce moment-là.
- [ ] Rouvrir la publication quand une app en a besoin.

## 2026-12-17

### Le dépôt

- **Demande :** un dépôt pour partager les composants entre toutes les apps, en monorepo avec Bun : web en React d'abord, mobile ensuite, paquets privés.
- **Fait :** lecture des cinq apps. Chacune avait sa base : HeroUI Native (wargame-app), HeroUI web (wargame-admin), shadcn avec Radix (calc40k), shadcn avec Base UI (docs de starmap), composants maison (Orbit). Toutes sont en React 19 et Tailwind 4.
- **Fait :** l'ancien kit découpé en un fichier par composant dans `ui-react`, le style et les couleurs dans `ui-styles`, une galerie dans `apps/web`.
- **Ajouté, sur React Aria :** Combobox, DateField, Tooltip, et Menu et Select réécrits. Textes en français et en anglais par `UiProvider`.
- **Ajouté :** accent violet, thème Tailwind, thèmes HeroUI web et mobile.
- **Corrigé au passage :** l'arbre pouvait bloquer la page si deux nœuds étaient parents l'un de l'autre.
- **Vérifié :** contrastes de chaque thème et accent, clavier des composants, rendu en clair, en sombre et à 390px de large. Publication répétée sur un registre local, puis installation avec `bun add` et rendu dans Next.js et dans une page construite par Bun. Une copie de wargame-app se construit avec le thème mobile.
- **Pas vérifié :** une fenêtre Tauri, un vrai téléphone, GitHub Packages, l'installation avec `npm add`.
- **Ensuite :** publication mise en pause, dépôt déclaré source de vérité du design, ajout de ce journal et de la configuration Claude.

### Orbit

- **Demande :** garder la couleur d'un statut réglable, et dessiner la vue Cards, qui est utilisée.
- **Fait :** choix limité aux couleurs de base dans les réglages ; vue Cards avec les branches à droite pour lier un ticket.

### Claude

- **Fait :** skill `industrieh` enregistrée sur le compte, pour que chaque conversation connaisse la charte.

## 2026-12-16

### Le design

- **Écarté :** le style pixel du premier logo. L'interface doit rester sobre et très propre, comme un vaisseau spatial agréable à utiliser.
- **Retenu :** la direction « Horizon » mélangée à « Habitacle », avec ses blocs doux, puis poussée vers la netteté de GitHub. Ajout du vert. Couleurs pastel gardées.
- **Retenu :** le crâne lisse à visière comme logo.
- **Fait :** la charte et un premier kit de composants.

### Orbit

- **Fait :** maquettes de l'ouverture, de l'arbre, d'Overview, des tickets du sprint et de la configuration du projet. Elles ont apporté 19 composants à la charte, dont Tree, Board, Drawer, WindowBar et Launch.

## Les maquettes

Elles sont sur claude.ai, visibles seulement par leur propriétaire.

| Maquette                                                        | Lien                                                |
| --------------------------------------------------------------- | --------------------------------------------------- |
| Charte Industrieh                                               | <https://claude.ai/artifact/7HzMYgCD7k4SBtNs32B6Fc> |
| Orbit                                                           | <https://claude.ai/artifact/4KpXHiYLxnxDHkHz3mzmtk> |
| calc40k et kteam, proposées le 17 décembre, pas encore validées | <https://claude.ai/artifact/V1fnid5gXLUbHRkaqRdimJ> |
