/**
 * What the browser keeps for the next visit. It can refuse, and says so with an error: a choice then
 * only lasts until the page is closed.
 */
export function load(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function save(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Nothing to do: the page still follows the choice.
  }
}
