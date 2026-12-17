# CLAUDE.md

Le design system des apps Industrieh. **Ce dépôt est la source de vérité du design** : couleurs, règles, logo, composants. La charte de claude.ai et la skill `industrieh` n'en sont que des copies. Si elles le contredisent, ce dépôt a raison.

Avant de commencer, lire :

1. [docs/LOGS.md](docs/LOGS.md), « Où on en est » et les dernières entrées ;
2. [docs/decisions.md](docs/decisions.md), pour ne pas rouvrir un choix déjà fait ;
3. [docs/charte.md](docs/charte.md), avant de dessiner quoi que ce soit.

## Garder la trace

Chaque séance qui change le dépôt laisse une trace, en même temps que le changement.

- **[docs/LOGS.md](docs/LOGS.md)**, toujours. Une entrée sous la date du jour, en haut : la demande, ce qui a été fait, ce qui a été vérifié et comment, ce qui ne l'a pas été. Mettre à jour « Où on en est » et « À faire ».
- **[docs/decisions.md](docs/decisions.md)**, pour chaque choix : ce qui est retenu, ce qui est écarté, pourquoi. Une décision ancienne ne se réécrit pas, une nouvelle la remplace.
- Noter aussi ce que l'utilisateur a refusé, avec ses raisons : c'est ce qui évite de le reproposer.
- Écrire ce qui s'est vraiment passé. Un test non lancé se dit « pas vérifié ».
- Jamais de clé, de mot de passe ni de donnée personnelle dans ces fichiers.

Le hook `.claude/hooks/journal.ts` relance Claude Code une fois s'il termine sans avoir touché au journal.

## Rien n'est publié pour le moment

Ne pas lancer `bun publish`, `bun run release` ni le workflow Release sans que l'utilisateur le demande. Chaque changement visible par une app reçoit quand même son changeset.

## Où vont les choses

| Dossier                                        | Contient                                          |
| ---------------------------------------------- | ------------------------------------------------- |
| `packages/ui-styles/tokens.json`               | La seule source des couleurs, tailles et arrondis |
| `packages/ui-styles/accents.json`              | L'accent propre à une app                         |
| `packages/ui-styles/src/components.css`        | Le style de tous les composants, classes `ih-…`   |
| `packages/ui-styles/scripts/themes.ts`         | Ce qui est généré : CSS, Tailwind, HeroUI         |
| `packages/ui-react/src/components/`            | Un fichier par composant                          |
| `packages/ui-react/src/index.ts`, `desktop.ts` | Ce qui est exporté                                |
| `apps/web/src/examples.tsx`                    | Un exemple par composant, dans la galerie         |
| `brand/`                                       | Le logo et les icônes                             |
| `docs/`                                        | Charte, journal, décisions, méthode               |

`packages/ui-native` n'existe pas encore : il viendra avec WargameApp, sur HeroUI Native.

## Commandes

Bun 1.4.5, jamais npm ni yarn.

```sh
bun run dev      # la galerie
bun run check    # construction, format, code, types, tests
bun run changeset
```

Un changement est fini quand `bun run check` passe et que le rendu a été regardé dans la galerie : thèmes sombre et clair, accents os et violet, et 390px de large.

## Règles

- **Le comportement vient de React Aria** dès qu'il y a une liste, un calendrier ou quelque chose qui s'ouvre. Ne pas réécrire le clavier ou le focus à la main.
- **Aucune couleur en dur**, ni en CSS ni en TSX : `var(--ih-…)`. Un test le vérifie.
- **Le préfixe `--ih-` est obligatoire.** Sans lui, `--accent` ou `--muted` changeraient les couleurs d'une app sur HeroUI ou shadcn.
- **Le CSS reste dans `@layer components`**, pour que les classes Tailwind d'une app passent devant.
- **Aucun mot écrit dans un composant** : passer par `useLabels()`, en français et en anglais.
- **`onChange` donne la valeur**, jamais l'événement. Exception : `Field` et `Checkbox`, qui suivent `<input>`.
- **Un composant propre au bureau** va dans `desktop.ts`. Le paquet ne dépend jamais de Tauri.
- **Un nouveau composant** vient avec son style, son export, son exemple dans la galerie, un test s'il réagit à quelque chose, et un changeset.
- **Retirer ou renommer une propriété** casse les apps : changeset `minor` tant qu'on est en 0.x, avec la marche à suivre dans le texte.
- Documentation et commentaires en français, noms du code et messages de commit en anglais.
- Pas de commit ni de push sans demande.
