export const rad: number = Math.PI / 180

/** Une coordonnée, au dixième. */
export function f(n: number): string {
  return n.toFixed(1)
}

/** Un nombre avec ses milliers séparés par une espace. */
export function nf(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0')
}
