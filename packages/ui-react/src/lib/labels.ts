import { useLocale } from 'react-aria-components'

const fr = {
  adjustLess: 'Baisser',
  adjustMore: 'Augmenter',
  calendar: 'Ouvrir le calendrier',
  cancel: 'Annuler',
  clear: 'Effacer',
  close: 'Fermer',
  failed: 'En erreur',
  less: 'Moins',
  main: 'Principale',
  more: 'Plus',
  nobody: 'Personne',
  noResult: 'Aucun résultat',
  nothing: 'Rien ici',
  opened: 'Ouverts',
  reset: 'Revenir au départ',
  running: 'En cours',
  save: 'Enregistrer',
  showAll: 'Tout afficher',
}

const en: typeof fr = {
  adjustLess: 'Lower',
  adjustMore: 'Raise',
  calendar: 'Open the calendar',
  cancel: 'Cancel',
  clear: 'Clear',
  close: 'Close',
  failed: 'Failed',
  less: 'Less',
  main: 'Main',
  more: 'More',
  nobody: 'Nobody',
  noResult: 'No result',
  nothing: 'Nothing here',
  opened: 'Opened',
  reset: 'Back to the start',
  running: 'Running',
  save: 'Save changes',
  showAll: 'Show all',
}

/**
 * The words the components write themselves, in English or French.
 *
 * The language comes from `UiProvider`, or from the browser. Any language other
 * than French falls back to English.
 */
export function useLabels(): typeof fr {
  return useLocale().locale.startsWith('fr') ? fr : en
}
