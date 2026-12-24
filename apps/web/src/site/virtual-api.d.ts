/**
 * Built by `apiPlugin`, in `scripts/api/index.ts`. The type is imported in place: an `import` at the
 * top would turn this file into a module, which can only add to a module that already exists.
 */
declare module 'virtual:api' {
  const api: import('./api').ComponentDoc[]
  export default api
}
