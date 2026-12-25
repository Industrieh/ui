/** What `Dialog` opened, from the first to the last. */
const opened = new Set<HTMLDialogElement>()

/** Opens a dialog above everything, and gives what closes it. */
export function showDialog(dialog: HTMLDialogElement): () => void {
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
    // One that the app made by itself. Nothing tells in what order those opened.
    [...document.querySelectorAll('dialog[open]')].at(-1)
  )
}
