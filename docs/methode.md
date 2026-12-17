# Travailler le design avec Claude

Un bon résultat vient d'une boucle courte, toujours dans le même ordre, plus que d'un long prompt.

## La boucle, écran par écran

1. **L'intention.** Une phrase : ce que la personne vient faire ici, et l'élément le plus important.
2. **La disposition.** Demander deux ou trois mises en page vraiment différentes sur un canvas, avec ces composants et de vraies données. En garder une.
3. **Les états.** Vide, en chargement, en erreur, avec un texte très long, sur téléphone. Avant de coder.
4. **Le code.** Passer la maquette retenue à Claude Code, dans ce dépôt pour un composant, dans l'app pour un écran.
5. **La comparaison.** Faire capturer l'écran codé, le comparer à la maquette, corriger les écarts un par un.
6. **La règle.** Une correction qui revient deux fois s'ajoute à [la charte](charte.md), pas au prompt.

## Formuler une remarque

Nommer l'endroit, le problème et l'effet voulu.

| Trop vague      | Utile                                                                  |
| --------------- | ---------------------------------------------------------------------- |
| « Plus joli »   | « Le résultat se lit après le formulaire, il doit se voir en premier » |
| « Trop chargé » | « Trois contours autour du même champ, garde celui du champ »          |
| « Plus GitHub » | « Cette liste n'est pas régulière, aligne états, titres et dates »     |

## Relecture avant de publier

- Combien de boutons pleins ? Un seul.
- Chaque couleur dit-elle quelque chose ? Sinon, la retirer.
- En plissant les yeux, le plus important ressort-il ?
- Que peut-on enlever sans perdre d'information ?
- Tout marche-t-il au clavier, dans les deux thèmes, à 390px de large ?
- Les textes sont-ils vrais, simples, sans remplissage ?
