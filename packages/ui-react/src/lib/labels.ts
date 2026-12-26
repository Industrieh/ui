import { useLocale } from 'react-aria-components'

const fr = {
  adjustLess: 'Baisser',
  adjustMore: 'Augmenter',
  attachedTo: 'rattaché à',
  byDefault: 'Par défaut',
  calendar: 'Ouvrir le calendrier',
  cancel: 'Annuler',
  close: 'Fermer',
  code: 'le code',
  copied: 'Copié',
  copy: 'Copier',
  danger: 'Danger',
  dayFrom: 'Choisir un jour à partir du',
  dayUpTo: "Choisir un jour jusqu'au",
  description: 'Description',
  failed: 'En erreur',
  less: 'Moins',
  main: 'Principale',
  more: 'Plus',
  move: 'Déplacer',
  movedTo: 'Déplacé vers',
  name: 'Nom',
  nobody: 'Personne',
  noResult: 'Aucun résultat',
  note: 'Remarque',
  nothing: 'Rien ici',
  ok: 'En ordre',
  onThisPage: 'Sur cette page',
  opened: 'Projets ouverts',
  required: 'obligatoire',
  reset: 'Revenir au départ',
  running: 'En cours',
  save: 'Enregistrer',
  showAll: 'Tout afficher',
  skip: 'Aller au contenu',
  toCheck: 'À vérifier',
  type: 'Type',
  warning: 'Attention',
}

const en: typeof fr = {
  adjustLess: 'Lower',
  adjustMore: 'Raise',
  attachedTo: 'attached to',
  byDefault: 'Default',
  calendar: 'Open the calendar',
  cancel: 'Cancel',
  close: 'Close',
  code: 'the code',
  copied: 'Copied',
  copy: 'Copy',
  danger: 'Danger',
  dayFrom: 'Choose a day from',
  dayUpTo: 'Choose a day up to',
  description: 'Description',
  failed: 'Failed',
  less: 'Less',
  main: 'Main',
  more: 'More',
  move: 'Move',
  movedTo: 'Moved to',
  name: 'Name',
  nobody: 'Nobody',
  noResult: 'No result',
  note: 'Note',
  nothing: 'Nothing here',
  ok: 'All good',
  onThisPage: 'On this page',
  opened: 'Open projects',
  required: 'required',
  reset: 'Back to the start',
  running: 'Running',
  save: 'Save changes',
  showAll: 'Show all',
  skip: 'Skip to the content',
  toCheck: 'To check',
  type: 'Type',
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
