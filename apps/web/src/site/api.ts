/** What `scripts/api/` reads in the types of `ui-react` and `ui-charts`, for the tables of props. */
export interface PropDoc {
  name: string
  type: string
  required: boolean
  /** As written in the code: `'secondary'`, `100`. */
  default?: string
  description: string
}

/** The object behind a prop: `BoardCard`, or `items[]` when its type has no name. */
export interface ShapeDoc {
  name: string
  description: string
  props: PropDoc[]
}

export interface ComponentDoc {
  name: string
  /** Its file in the `components/` of its package, without the extension. */
  file: string
  /** The same file, from the top of the repository. */
  path: string
  /** The import path. */
  from: string
  description: string
  props: PropDoc[]
  /** The tags whose attributes it takes too: `button`. */
  attributes: string[]
  shapes: ShapeDoc[]
}
