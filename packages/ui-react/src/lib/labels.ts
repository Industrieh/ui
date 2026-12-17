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
 * Les mots que les composants écrivent eux-mêmes, en français ou en anglais.
 *
 * La langue vient de `UiProvider`, ou de celle du navigateur. Toute autre langue
 * que le français donne l'anglais.
 */
export function useLabels(): typeof fr {
  return useLocale().locale.startsWith('fr') ? fr : en
}
