# Décisions

Ce qui a été choisi, ce qui a été écarté, et pourquoi. Une décision ne se réécrit pas : une nouvelle la remplace, avec sa date. La plus récente est en haut.

## 2026-12-17 : ce dépôt est la source de vérité du design

**Le design se change ici, et nulle part ailleurs.** Les couleurs dans `tokens.json`, les règles dans `docs/charte.md`, les composants dans `packages/`, le logo dans `brand/`. La charte de claude.ai devient une copie, utile pour dessiner des maquettes : si elle contredit ce dépôt, ce dépôt a raison. Remplace la règle d'avant, où la charte de claude.ai faisait foi.

**Rien n'est publié pour le moment.** `release.yml` ne part qu'à la main. Les changements s'accumulent dans `.changeset/` : la première version publiée, 0.1.0, les contiendra tous.

**Une trace de tout.** Ce qui est fait va dans `docs/LOGS.md`, ce qui est choisi va ici. Claude Code est relancé s'il termine un changement sans l'avoir noté (`.claude/hooks/journal.ts`).

## 2026-12-17 : le socle

**Notre design, sur React Aria.** L'apparence existait déjà dans la charte. Il manquait le comportement des listes, calendriers et menus. React Aria l'apporte sans style, et couvre aussi les tableaux et les arbres. Écartés : HeroUI web, dont il faudrait suivre le rendu à chaque mise à jour ; Base UI, sans calendrier ni tableau ; tout écrire nous-mêmes, pour le clavier et l'accessibilité.

**HeroUI Native sur mobile.** WargameApp l'utilise et il convient. Il reçoit les couleurs de la charte par un thème. `ui-native` sera créé quand WargameApp en aura besoin.

**Pas de paquet pour Tauri.** Une app Tauri affiche une page web : elle prend les composants web. Les deux seuls qui n'ont de sens que là, `WindowBar` et `Launch`, sont dans `ui-react/desktop`.

**Le style dans un paquet sans React.** Une autre librairie (Vue, Svelte) pourra reprendre les mêmes classes.

**Un accent par app.** WargameApp garde son violet. Un accent change quatre couleurs : `action`, `action-hover`, `on-action`, `accent`. Les couleurs d'état ne bougent jamais.

**GitHub Packages.** Gratuit et privé. Limite acceptée : le nom `@industrieh` pointe vers un seul registre par app, donc une app ne peut pas prendre `ui-react` ici et `starmap` sur npm. Si le cas arrive, publier aussi starmap sur GitHub Packages, ou passer à npm privé.

**`bun publish` sans script.** Depuis Bun 1.4, `bun publish --filter` publie dans l'ordre des dépendances, écrit les bonnes versions à la place de `workspace:` et saute ce qui est déjà en ligne. Les scripts de starmap ne sont pas nécessaires ici. La clé passe par `.npmrc` : `NPM_CONFIG_TOKEN` ne s'applique pas à un registre choisi par nom, vérifié sur Bun 1.4.5.

## 2026-12-16 : le design

**Sobre et net, sans pixels.** Écarté : le style pixel du premier logo. La demande est une interface sobre, ultra nette et agréable à utiliser. La référence est la propreté de GitHub, avec la douceur des blocs de la direction « Habitacle » et l'horizon comme signature.

**La couleur signale, elle ne décore pas.** Quand tout va bien, rien n'est vif. Vert, ambre et rouge disent un état, toujours avec un mot ou une icône.

**La forme dit la sorte d'objet, la couleur dit son état.** Dans Orbit, chaque sorte de branche avait sa couleur, en concurrence avec celles des états.

**Annuler plutôt que confirmer.** Un geste réversible se fait tout de suite. Seule une suppression définitive demande une confirmation.

## Choix propres à une app

Ils ne font pas partie du design system.

- **Orbit** : la couleur d'un statut ou d'un type de ticket est réglable, parmi gris, accent, vert, ambre et rouge (2026-12-17). Textes en anglais.
