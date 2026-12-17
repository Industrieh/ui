# La charte

Industrieh réunit les apps d'une même personne : calc40k, starmap, showtime, WargameApp et les suivantes. L'interface est nette comme un bon outil de travail et douce comme l'intérieur d'un vaisseau. Trois principes décident de tout :

1. **Calme quand tout va bien.** C'est la règle du cockpit sombre en aviation : la couleur n'apparaît que pour dire quelque chose.
2. **Des traits fins, pas des effets.** Les blocs se séparent par un trait de 1px. Pas de dégradé, de flou ni de lueur. Seul ce qui passe au-dessus de la page porte une ombre : menu, tiroir, notification, barre d'enregistrement.
3. **Une seule chose importante par écran.** Un chiffre, un message ou une action ressort, le reste se range.

Si un choix n'est pas couvert ici, prendre le plus sobre.

## Ce qui rend une app reconnaissable

- Le crâne à visière et son œil rouge, à côté du nom de l'app (`Logo`).
- La même barre du haut partout (`AppBar`).
- L'horizon (`Horizon`, `Timeline`, ou `Launch` à l'ouverture) et le cadran (`Dial`), une fois chacun au plus par écran.
- La couleur os, `action` en thème sombre.

## Couleur

| Couleur    | Veut dire                                  | Tokens                                   |
| ---------- | ------------------------------------------ | ---------------------------------------- |
| Os ou noir | Ce qu'on peut faire, ce qui est choisi     | `action`, `accent`                       |
| Vert       | C'est réussi, c'est en ligne, ça progresse | `ok`, `ok-ground`, `ok-line`             |
| Ambre      | Ça marche, mais il faut regarder           | `warn`, `warn-ground`, `warn-line`       |
| Rouge      | C'est en panne, ou on va supprimer         | `danger`, `danger-ground`, `danger-line` |

- Fond `ground`, blocs `block`, en-têtes de bloc `head`, traits `line`. Texte `ink`, secondaire `muted`.
- Un bouton n'est jamais vert : le vert dit que c'est fait, pas que c'est à faire.
- Une couleur est toujours accompagnée d'un mot ou d'une icône.
- `logo-eye` reste dans le logo. Il ne sert ni aux erreurs ni aux notifications.
- Ne jamais écrire une couleur en dur dans une app. Pour changer de teinte, modifier `packages/ui-styles/tokens.json`.
- Dans le code, chaque couleur est une variable `--ih-…` : `var(--ih-block)`. Avec Tailwind : `bg-block`.

### Un accent par app

Une app peut remplacer l'os par sa couleur, pour `action` et `accent` seulement. WargameApp a le violet. Les états restent vert, ambre et rouge, donc un accent n'est jamais l'une de ces trois couleurs.

Deux thèmes, sombre par défaut. Une `Box` avec `screen` reste sombre dans les deux, comme un écran de bord dans une cabine claire : une seule par page.

## Les formes disent la sorte

Quand une app range plusieurs sortes d'objets, chaque sorte a une **forme**, jamais une couleur : `shape-target`, `shape-triangle`, `shape-star`, `shape-dot`, `shape-diamond`. La couleur reste libre pour dire l'état. On lit alors deux choses d'un coup d'œil sans légende.

- La même sorte garde la même forme partout : arbre, tableau, boutons, détail.
- Une personne est toujours en initiales neutres (`Avatar`).

## Texte

- **Barlow** partout, en trois graisses : 400 pour lire, 500 pour les boutons et étiquettes, 600 pour les titres.
- Cinq tailles suffisent : `figure` 56, `page-title` 24, `block-title` 16, `body` 15, `detail` 14. `tag` (13) est réservé aux étiquettes et compteurs.
- Casse de phrase partout. Pas de capitales espacées ni de petit libellé au-dessus d'un titre.
- Les chiffres alignés en colonne sont en `font-variant-numeric: tabular-nums`.

## Forme et espace

- Arrondis : `radius-block` pour les blocs, `radius-notice` pour les messages et menus, `radius-control` pour les boutons et champs, `radius-inner` à l'intérieur d'un contrôle. Plus l'élément est petit, plus l'arrondi l'est.
- `space-4` (16px) entre deux blocs et dans un bloc.
- Contrôles de 36px sur ordinateur, 44px sur téléphone : `control-height` s'en charge.
- Contenu aligné à gauche, sur `page-width` au plus. Jamais un bloc dans un bloc.

## États

- **Survol** : le fond change légèrement, rien ne bouge ni ne grandit.
- **Focus** : anneau plein `ink` de 2px, visible sur tous les fonds.
- **En cours** : `busy` sur le bouton, avec un texte qui dit ce qui se passe.
- **Désactivé** : la raison est écrite à côté.
- Mouvements courts, `fast` et `move`, uniquement en réponse à une action. Ils s'arrêtent avec `prefers-reduced-motion`.

## Revenir en arrière plutôt que confirmer

- Ranger, déplacer, renommer : on le fait tout de suite, puis un `Toast` propose « Annuler ».
- Supprimer pour de bon : un `Dialog`, dont le bouton répète le verbe.
- Des réglages qui vont ensemble : une `SaveBar` au premier changement. Un réglage isolé s'applique tout de suite.

## Ton

On tutoie, en phrases courtes et simples. L'univers pirate vit dans le logo, pas dans les mots.

- Bouton : « Relancer l'envoi ». Pendant : « Envoi en cours ». Après : « Les 2 e-mails sont partis. »
- Erreur : « Ajoute une extension, comme .fr ». On dit comment corriger, sans s'excuser.
- Écran vide : « Aucune carte pour l'instant », puis la première action.

Pas d'emoji ni de point d'exclamation.

## Construire un écran

1. `AppBar`, puis `Page` avec un titre et une action principale au plus.
2. Un `Notice` s'il y a quelque chose à traiter, un seul.
3. L'information principale en premier, puis les détails. À gauche ce qu'on regarde, à droite ce qu'on règle.
4. Une suite d'éléments : `List`. Des valeurs à comparer : `<table className="ih-table">`.
5. Prévoir l'écran vide, en chargement, en erreur, et sur téléphone.

Les écrans d'exemple de la charte (« EcranVueEnsemble », « EcranActivite ») montrent le résultat attendu. S'en rapprocher avant d'inventer une disposition.

## Construire une app de bureau

Tout est dans un `ih-window`, qui fait la hauteur de la fenêtre.

1. `WindowBar` : le crâne et un onglet par projet ouvert. `lights` sur macOS.
2. `AppBar` avec `compact` : les pages du projet, la recherche, annuler et refaire. Les réglages du projet sont le dernier onglet ; ceux de l'app sont dans `WindowBar`.
3. `Page` avec `wide` : l'objet principal prend la place, **un seul panneau** à droite. Ce qu'on choisit remplace le contenu de ce panneau, ou s'ouvre dans un `Drawer` si la page a besoin de toute la largeur.
4. Sans projet ouvert, `Launch` et la liste des projets récents.
5. Prévoir 800px de large : les colonnes passent l'une sous l'autre.

| Écran            | Pour                                              |
| ---------------- | ------------------------------------------------- |
| `EcranOuverture` | Ouvrir un projet                                  |
| `EcranArbre`     | Voir des objets reliés et ranger ceux qui restent |
| `EcranTickets`   | Suivre un travail par étapes                      |
| `EcranReglages`  | Configurer                                        |

### Clavier

- Chaque geste fréquent a une touche, écrite avec `Kbd` près du bouton ou dans son texte au survol.
- `/` cherche, `?` montre les raccourcis, Échap ferme, `z` annule.
- Tout ce qui se glisse se déplace aussi avec les flèches.
