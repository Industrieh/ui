import { useLocale } from 'react-aria-components'

const fr = {
  adjustLess: 'Baisser',
  adjustMore: 'Augmenter',
  attachedTo: 'rattaché à',
  calendar: 'Ouvrir le calendrier',
  cancel: 'Annuler',
  close: 'Fermer',
  code: 'le code',
  copied: 'Copié',
  copy: 'Copier',
  danger: 'Danger',
  dayFrom: 'Choisir un jour à partir du',
  dayUpTo: "Choisir un jour jusqu'au",
  failed: 'En erreur',
  less: 'Moins',
  main: 'Principale',
  more: 'Plus',
  move: 'Déplacer',
  movedTo: 'Déplacé vers',
  nobody: 'Personne',
  noResult: 'Aucun résultat',
  note: 'Remarque',
  nothing: 'Rien ici',
  ok: 'En ordre',
  opened: 'Projets ouverts',
  reset: 'Revenir au départ',
  running: 'En cours',
  save: 'Enregistrer',
  showAll: 'Tout afficher',
  skip: 'Aller au contenu',
  toCheck: 'À vérifier',
  warning: 'Attention',
}

const en: typeof fr = {
  adjustLess: 'Lower',
  adjustMore: 'Raise',
  attachedTo: 'attached to',
  calendar: 'Open the calendar',
  cancel: 'Cancel',
  close: 'Close',
  code: 'the code',
  copied: 'Copied',
  copy: 'Copy',
  danger: 'Danger',
  dayFrom: 'Choose a day from',
  dayUpTo: 'Choose a day up to',
  failed: 'Failed',
  less: 'Less',
  main: 'Main',
  more: 'More',
  move: 'Move',
  movedTo: 'Moved to',
  nobody: 'Nobody',
  noResult: 'No result',
  note: 'Note',
  nothing: 'Nothing here',
  ok: 'All good',
  opened: 'Open projects',
  reset: 'Back to the start',
  running: 'Running',
  save: 'Save changes',
  showAll: 'Show all',
  skip: 'Skip to the content',
  toCheck: 'To check',
  warning: 'Warning',
}

/**
 * The words the components write themselves, in English or French.
 *
 * The language comes from `UiProvider`, or from the browser. Any language other than French falls
 * back to English.
 */
export function useLabels(): typeof fr {
  const { locale } = useLocale()
  return /^fr\b/.test(locale) ? fr : en
}
