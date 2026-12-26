/** What `Dialog` opened, from the first to the last. */
const opened = new Set<HTMLDialogElement>()

/** Opens a dialog above everything, and gives what closes it. */
export function showDialog(dialog: HTMLDialogElement): () => void {
  // While a list is open, like the menu that it comes from, React Aria hides what is around it: this
  // dialog, or its parts when something is said in it.
  for (const part of [dialog, ...dialog.children]) {
    part.removeAttribute('inert')
    part.removeAttribute('aria-hidden')
  }
  dialog.showModal()
  opened.add(dialog)
  return () => {
    opened.delete(dialog)
    dialog.close()
  }
}

/** The dialog above everything, if one is open. What is behind it is blocked. */
export function topDialog(): Element | undefined {
  return (
    [...opened].findLast((dialog) => dialog.open) ??
    // One that the app made by itself. Nothing tells in what order those opened. Not one that is only
    // laid in the page, like a cookie banner: it blocks nothing.
    [...document.querySelectorAll('dialog[open]')].findLast((dialog) => dialog.matches(':modal'))
  )
}
