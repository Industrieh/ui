/** Assemble des classes, en ignorant ce qui est vide. */
export function cx(...names: (string | false | null | undefined)[]): string {
  return names.filter(Boolean).join(' ')
}
